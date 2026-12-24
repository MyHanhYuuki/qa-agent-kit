#!/usr/bin/env node
// Static checker of the contract tests: node scripts/check_contract.mjs [file ...]   (default: every test file of
// tests/consumer, tests/provider, tests/negative, tests/resilience). run_tests.mjs runs it first (exit 2 on an error).
// Rules (error unless said otherwise):
//   CC-0  a consumer test names its pair on a line "// pair: A" (real client.js) or "// pair: B" (hand-written client)
//   CC-1  pair A imports the client from sut/downloads/vendor/client.js (fetched at a pinned commit and SHA-256), never
//         a copy or a hand-written stand-in
//   CC-2  a consumer test does not write pact files: no fs import, no writeFile, PactV3 gets dir: pactDir()
//   CC-3  response bodies and headers use matchers: a literal outside a matcher call (status excepted), equal() (byte
//         for byte), a literal array, a bare variable or a spread variable is a hard-coded value; the value of a
//         variable is not followed, so it must be inlined where the checker can read it. Allowed: inline NC hooks
//         (NC === 'NC-n' ? … : …) whose values are matchers
//   CC-4  every given('<state>') has a handler of the same name in stateHandlers of the provider test of that provider
//         (Pact JS only warns on a missing handler and verifies anyway)
//   CC-5  consumerVersionSelectors has no bare latest ({ latest: true } or with consumer only): it picks the newest pact
//         of every branch, including negative-control branches
//   CC-6  no test writes into the downloaded sources (sut/downloads, client.js): negative controls mutate a temporary copy
//   CC-7  every resilience test reports x/N with xOfN()
//   CC-8  every interaction of pair B has a comment <File>.java:<line> of the code it models; when the file is fetched
//         (sut/downloads/java/) the line exists
//   CC-9  every test name carries a TC id (TC-nnn): the run record and the RTM map tests by it
//   CC-10 every negative test records its control with negativeControl()
//   CC-11 test.only / only: true is an error; skip is a warning (a skipped test makes the run incomplete)
//   CC-12 stateHandlers of a provider test are wrapped by guardStates(t, { … }) (lib/contract.mjs): an error while
//         setting up a state is then recorded and makes the run a run error (CDC-09) instead of a contract failure
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PARTS = ['consumer', 'provider', 'negative', 'resilience'];
const VENDOR = 'sut/downloads/vendor/client.js';
const MATCHERS = ['like', 'eachLike', 'atLeastOneLike', 'atMostLike', 'constrainedArrayLike', 'integer', 'decimal', 'number', 'boolean', 'string', 'regex', 'datetime', 'timestamp', 'date', 'time', 'uuid', 'includes', 'nullValue', 'eachKeyMatches', 'eachValueMatches', 'fromProviderState', 'url', 'hexadecimal', 'ipv4Address', 'email'];

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.test.mjs')) acc.push(p);
  }
  return acc;
}

export function testFiles(root) {
  return PARTS.flatMap((p) => walk(path.join(root, 'tests', p)).map((f) => ({ part: p, file: f })));
}

/** Index of the bracket closing the one at `open`, skipping strings, template literals and comments; -1 when none. */
export function closing(text, open) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++;
      continue;
    }
    if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && text[i + 1] === '*') { i = text.indexOf('*/', i + 2); if (i < 0) return -1; i++; continue; }
    if (pairs[c]) stack.push(pairs[c]);
    else if (c === ')' || c === ']' || c === '}') {
      if (stack.pop() !== c) return -1;
      if (!stack.length) return i;
    }
  }
  return -1;
}

/** Text of the call or literal that starts at the first bracket after `from`. */
function bracketAfter(text, from, ch) {
  const open = text.indexOf(ch, from);
  if (open < 0) return null;
  const end = closing(text, open);
  return end < 0 ? null : { start: open, end, body: text.slice(open, end + 1) };
}

const lineOf = (text, i) => text.slice(0, i).split('\n').length;

/** Text with every matcher call replaced by M (its arguments are examples, not values the provider must return). */
export function stripMatchers(text) {
  const re = new RegExp(`\\b(?:${MATCHERS.join('|')})\\s*\\(`, 'g');
  let out = text, m;
  while ((m = re.exec(out))) {
    const open = out.indexOf('(', m.index);
    const end = closing(out, open);
    if (end < 0) break;
    out = `${out.slice(0, m.index)}M${out.slice(end + 1)}`;
    re.lastIndex = m.index + 1;
  }
  return out;
}

/** Hard-coded parts of a willRespondWith(…) text once matcher calls are removed (CC-3). */
export function hardcoded(body) {
  let s = stripMatchers(body)
    .replace(/\b(?:NC|ncCase\(\))\s*[!=]==?\s*(['"])NC-\d+\1/g, 'M')
    .replace(/\bstatus\s*:\s*\d+/g, 'status: M')
    .replace(/(['"])(?:\\.|(?!\1).)*\1(?=\s*:(?!:))/g, 'K');
  const out = [];
  for (const m of s.matchAll(/(['"`])(?:\\.|(?!\1).)*\1/g)) out.push(`giá trị cứng ${m[0].slice(0, 40)}`);
  s = s.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, 'S');
  for (const m of s.matchAll(/(?<![\w$.])-?\d+(?:\.\d+)?(?![\w$])/g)) out.push(`số cứng ${m[0]}`);
  for (const m of s.matchAll(/:\s*(true|false|null|undefined)\b/g)) out.push(`giá trị cứng ${m[1]}`);
  for (const m of s.matchAll(/\.\.\.\s*([A-Za-z_$][\w$.]*)/g)) out.push(`spread biến ${m[1]} (máy kiểm không đọc được giá trị)`);
  for (const m of s.matchAll(/(?:^|[{,(]\s*)(?:[\w$]+|K)\s*:\s*([A-Za-z_$][\w$.]*)\s*(?=[,})\n])/g)) if (m[1] !== 'M') out.push(`biến ${m[1]} không qua matcher`);
  return out;
}

/** Keys at the top level of an object literal text "{ … }". */
function topKeys(obj) {
  const keys = [];
  let depth = 0;
  for (let i = 0; i < obj.length; i++) {
    const c = obj[i];
    if (c === '"' || c === "'" || c === '`') {
      const s = i;
      for (i++; i < obj.length && obj[i] !== c; i++) if (obj[i] === '\\') i++;
      if (depth === 1 && /^\s*:/.test(obj.slice(i + 1))) keys.push(obj.slice(s + 1, i));
      continue;
    }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (depth === 1 && /[A-Za-z_$]/.test(c) && !/[\w$]/.test(obj[i - 1] ?? '')) {
      const m = /^([A-Za-z_$][\w$]*)\s*:(?!:)/.exec(obj.slice(i));
      if (m) keys.push(m[1]);
    }
  }
  return keys;
}

const imports = (text) => [...text.matchAll(/\bimport\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]/g)].map((m) => ({ spec: m[1] ?? m[2], index: m.index }));
const optionsOf = (text, ctor) => { const i = text.search(new RegExp(`new\\s+${ctor}\\s*\\(`)); return i < 0 ? null : bracketAfter(text, i, '('); };
const strProp = (body, key) => (new RegExp(`\\b${key}\\s*:\\s*(['"])(.*?)\\1`).exec(body ?? '') ?? [])[2] ?? null;
const testBlocks = (text) => {
  const starts = [...text.matchAll(/(?<![.\w$])test(?:\.(?:only|skip|todo))?\s*\(/g)].map((m) => m.index);
  return starts.map((s, i) => ({ start: s, text: text.slice(s, starts[i + 1] ?? text.length) }));
};

/** { 'consumer|provider': [interaction descriptions] } declared by the consumer tests. */
export function declaredInteractions(root, feature) {
  const out = {};
  const dir = feature ? path.join(root, 'tests', 'consumer', feature) + path.sep : null;
  for (const { file } of testFiles(root).filter((x) => x.part === 'consumer' && (!dir || x.file.startsWith(dir)))) {
    const text = fs.readFileSync(file, 'utf8');
    const opts = optionsOf(text, 'PactV3')?.body;
    const key = `${strProp(opts, 'consumer')}|${strProp(opts, 'provider')}`;
    for (const m of text.matchAll(/\.uponReceiving\(\s*(['"])(.*?)\1/g)) (out[key] ??= []).includes(m[2]) || out[key].push(m[2]);
  }
  return out;
}

export function checkContract(root, only) {
  const errors = [], warns = [];
  const err = (rule, file, i, msg) => errors.push({ rule, where: `${path.relative(root, file).split(path.sep).join('/')}:${i}`, msg });
  let files = testFiles(root);
  if (only?.length) files = files.filter((f) => only.some((o) => path.resolve(o) === path.resolve(f.file)));
  const handlers = {}; // provider -> Set(state)
  const givens = []; // { provider, state, file, line }
  for (const { part, file } of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const b of testBlocks(text)) {
      const name = (/^test(?:\.\w+)?\s*\(\s*(['"`])(.*?)\1/.exec(b.text) ?? [])[2];
      if (!name || !/\bTC-\d{3}\b/.test(name)) err('CC-9', file, lineOf(text, b.start), `tên test không có mã TC-nnn: ${name ?? '(không đọc được)'}`);
      if (part === 'resilience' && !/\bxOfN\s*\(/.test(b.text)) err('CC-7', file, lineOf(text, b.start), 'test chịu lỗi không ghi x/N bằng xOfN()');
      if (part === 'negative' && !/\bnegativeControl\s*\(/.test(b.text)) err('CC-10', file, lineOf(text, b.start), 'test đối chứng âm không ghi bản ghi bằng negativeControl()');
    }
    text.split('\n').forEach((l, i) => {
      if (/\btest\.only\s*\(|\bonly\s*:\s*true\b/.test(l)) err('CC-11', file, i + 1, 'test.only / only: true');
      if (/\btest\.skip\s*\(|\bskip\s*:\s*(true|['"`])/.test(l)) warns.push({ rule: 'CC-11', where: `${path.relative(root, file)}:${i + 1}`, msg: 'test bị bỏ qua: lần chạy sẽ là incomplete' });
      if (/\b(writeFile|appendFile|copyFile|rename|rmSync|rm|unlink|cpSync|cp|truncate|open)(Sync)?\s*\(/.test(l) && /downloads|client\.js|\bsut\//.test(l)) err('CC-6', file, i + 1, 'test ghi vào nguồn đã tải (sut/downloads): sửa bản sao tạm');
    });
    if (part === 'consumer') {
      const pair = (/^\/\/\s*pair:\s*([AB])\b/m.exec(text) ?? [])[1];
      if (!pair) err('CC-0', file, 1, 'thiếu dòng "// pair: A" hay "// pair: B"');
      const imps = imports(text).map((x) => ({ ...x, rel: x.spec.startsWith('.') ? path.relative(root, path.resolve(path.dirname(file), x.spec)).split(path.sep).join('/') : x.spec }));
      if (pair === 'A' && !imps.some((x) => x.rel === VENDOR)) err('CC-1', file, 1, `cặp A không import client thật từ ${VENDOR}`);
      for (const x of imps) if (/client\.js$/.test(x.rel) && x.rel !== VENDOR) err('CC-1', file, lineOf(text, x.index), `import client từ ${x.rel}, không phải ${VENDOR}`);
      for (const x of imps) if (/^(node:)?fs(\/promises)?$/.test(x.spec)) err('CC-2', file, lineOf(text, x.index), 'consumer test import fs: pact chỉ do PactV3 ghi');
      text.split('\n').forEach((l, i) => { if (/\bwriteFile(Sync)?\s*\(/.test(l)) err('CC-2', file, i + 1, 'consumer test tự ghi file'); });
      const opts = optionsOf(text, 'PactV3');
      if (!opts) err('CC-2', file, 1, 'không thấy new PactV3({...})');
      else if (!/\bdir\s*:\s*pactDir\(\)/.test(opts.body)) err('CC-2', file, lineOf(text, opts.start), 'PactV3 phải ghi vào dir: pactDir() (thư mục riêng của lần chạy)');
      const provider = strProp(opts?.body, 'provider');
      for (const m of text.matchAll(/\.given\(\s*(['"])(.*?)\1/g)) givens.push({ provider, state: m[2], file, line: lineOf(text, m.index) });
      for (const m of text.matchAll(/\.willRespondWith\s*\(/g)) {
        const call = bracketAfter(text, m.index, '(');
        if (!call) continue;
        for (const h of hardcoded(call.body)) err('CC-3', file, lineOf(text, call.start), `${h} trong response: dùng matcher (like, regex, integer …), viết tại chỗ`);
      }
      if (pair === 'B') {
        const lines = text.split('\n');
        for (const m of text.matchAll(/\.uponReceiving\(/g)) {
          const at = lineOf(text, m.index) - 1;
          let from = at;
          while (from > 0 && !/(?<![.\w$])test(?:\.\w+)?\s*\(/.test(lines[from])) from--;
          let to = at;
          while (to < lines.length - 1 && !/executeTest\s*\(/.test(lines[to])) to++;
          const refs = lines.slice(from, to + 1).flatMap((l) => [...l.matchAll(/\/\/.*?\b([\w]+\.java):(\d+)/g)].map((r) => [r[1], Number(r[2])]));
          if (!refs.length) err('CC-8', file, at + 1, 'tương tác cặp B thiếu chú thích <File>.java:<dòng> của code Java nó mô phỏng');
          for (const [jf, ln] of refs) {
            const src = path.join(root, 'sut', 'downloads', 'java', jf);
            if (!fs.existsSync(src)) continue;
            const jl = fs.readFileSync(src, 'utf8').split('\n');
            if (ln < 1 || ln > jl.length || !jl[ln - 1].trim()) err('CC-8', file, at + 1, `${jf}:${ln} không có (file tải về có ${jl.length} dòng)`);
          }
        }
      }
    }
    if (part === 'provider') {
      const opts = optionsOf(text, 'Verifier');
      const provider = strProp(opts?.body, 'provider');
      const sh = opts && opts.body.indexOf('stateHandlers') >= 0 ? bracketAfter(opts.body, opts.body.indexOf('stateHandlers'), '{') : null;
      for (const k of sh ? topKeys(sh.body) : []) (handlers[provider] ??= new Set()).add(k);
      if (opts && opts.body.includes('stateHandlers') && !/\bstateHandlers\s*:\s*guardStates\s*\(\s*t\s*,/.test(opts.body)) err('CC-12', file, lineOf(text, opts.start + opts.body.indexOf('stateHandlers')), 'stateHandlers phải bọc bằng guardStates(t, { … }): lỗi dựng state thành run-error (CDC-09)');
      const sel = text.indexOf('consumerVersionSelectors');
      if (sel >= 0) {
        const arr = bracketAfter(text, sel, '[');
        const objs = [];
        for (let i = 1; arr && i < arr.body.length; i++) {
          if (arr.body[i] !== '{') continue;
          const e = closing(arr.body, i);
          if (e < 0) break;
          objs.push(arr.body.slice(i, e + 1));
          i = e;
        }
        if (!objs.length) err('CC-5', file, lineOf(text, sel), 'consumerVersionSelectors rỗng');
        for (const o of objs) {
          const keys = topKeys(o);
          if (keys.includes('latest') && keys.every((k) => k === 'latest' || k === 'consumer')) err('CC-5', file, lineOf(text, sel), `selector ${o.replace(/\s+/g, ' ')} lấy pact mới nhất mọi nhánh: thêm branch (hay mainBranch, deployedOrReleased)`);
        }
      }
    }
  }
  for (const g of givens) {
    if (!handlers[g.provider]?.has(g.state)) err('CC-4', g.file, g.line, `provider state "${g.state}" không có handler cùng tên trong stateHandlers của provider test ${g.provider}`);
  }
  return { errors, warns };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { errors, warns } = checkContract(root, process.argv.slice(2));
  for (const e of errors) console.log(`❌ ${e.rule} ${e.where}: ${e.msg}`);
  for (const w of warns) console.log(`⚠️ ${w.rule} ${w.where}: ${w.msg}`);
  console.log(`check_contract: ${errors.length} lỗi, ${warns.length} cảnh báo, ${testFiles(root).length} file test`);
  process.exitCode = errors.length ? 1 : 0;
}
