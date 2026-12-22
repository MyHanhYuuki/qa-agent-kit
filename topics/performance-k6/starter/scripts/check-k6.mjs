#!/usr/bin/env node
// Static checker of the k6 code and the load tables of each feature; runs before every run (run-k6.mjs calls it) and in CI.
// Usage: npm run check:k6 [-- <feature>]   (default: every folder of qa-runs/ that has scenarios.csv; source rules always)
// Rules (each prints ❌ with file or row; exit 1 on any error):
//   K6-1 duplicate keys in a thresholds object literal (k6 keeps one of them silently)
//   K6-2 threshold written by hand in a journey (thresholds come only from nfr.csv through k6/lib/config.js)
//   K6-3 scenario row whose thresholds do not come from approved nfr.csv rows: NFR id missing, not approved, load type
//        not matching the shape, bad metric / stat / unit / threshold; shape and executor not matching (config.js rules)
//   K6-4 a journey calls check() but a scenario has no threshold on `checks` (a failed check never fails a k6 run)
//   K6-5 URL literal in k6 code or in scripts/lib/stack.mjs whose host is outside qa-targets.json (C-47)
//   warnings: approved NFR row that no scenario scores; scenario with empty nfr_ids (background load, scores nothing)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseNfr, parseScenarios, buildScenario, buildThresholds, listIds } from '../k6/lib/config.js';
import { loadTargets, isAllowed } from './check-target.mjs';

/** Balanced {...} block starting at text[i] === '{' (quotes and comments skipped); returns end index (inclusive). */
function blockEnd(text, i) {
  let depth = 0, q = null;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '/' && text[j + 1] === '/') j = text.indexOf('\n', j) < 0 ? text.length : text.indexOf('\n', j);
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return j;
  }
  return text.length - 1;
}

/** Top-level keys of an object literal text "{ ... }": quoted or bare. */
export function topLevelKeys(obj) {
  const keys = [];
  let depth = 0, q = null, start = true;
  for (let j = 0; j < obj.length; j++) {
    const c = obj[j];
    if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
    if (depth === 1 && start) {
      const m = /^\s*(?:(['"`])((?:\\.|(?!\1).)*)\1|([A-Za-z_$][\w$]*))\s*:/.exec(obj.slice(j));
      if (m) { keys.push(m[2] ?? m[3]); j += m[0].length - 1; start = false; continue; }
    }
    if (c === '"' || c === "'" || c === '`') { q = c; start = false; }
    else if ('{[('.includes(c)) { depth++; start = depth === 1; }
    else if ('}])'.includes(c)) depth--;
    else if (c === ',' && depth === 1) start = true;
    else if (!/\s/.test(c)) start = false;
  }
  return keys;
}

const lineOf = (text, i) => text.slice(0, i).split('\n').length;
const stripComments = (l) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? '' : l.replace(/\s\/\/\s.*$/, ''));

function walk(root, dir, re) {
  const acc = [];
  const w = (d) => {
    if (!fs.existsSync(path.join(root, d))) return;
    for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
      const q = `${d}/${e.name}`;
      if (e.isDirectory()) w(q); else if (re.test(e.name)) acc.push(q);
    }
  };
  w(dir);
  return acc;
}

export function checkK6({ root = process.cwd(), features } = {}) {
  const errors = [], warns = [];
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r/g, '');
  const code = walk(root, 'k6', /\.js$/);
  const journeys = code.filter((f) => f.startsWith('k6/journeys/'));
  let usesCheck = false;

  for (const f of code) {
    const text = read(f);
    // K6-1, K6-2
    for (const m of text.matchAll(/thresholds\s*[:=]\s*\{/gi)) {
      const open = m.index + m[0].length - 1;
      const keys = topLevelKeys(text.slice(open, blockEnd(text, open) + 1));
      const seen = new Set();
      for (const k of keys) {
        if (seen.has(k)) errors.push(`K6-1 ${f}:${lineOf(text, m.index)}: khoá threshold "${k}" lặp (k6 bỏ qua một khoá, không báo)`);
        seen.add(k);
      }
      if (journeys.includes(f)) errors.push(`K6-2 ${f}:${lineOf(text, m.index)}: threshold viết tay trong hành trình; ngưỡng chỉ sinh từ nfr.csv đã duyệt (k6/lib/config.js)`);
    }
    if (journeys.includes(f) && /thresholds\s*\[/.test(text)) errors.push(`K6-2 ${f}: gán threshold trực tiếp (options.thresholds[...]); ngưỡng chỉ sinh từ nfr.csv đã duyệt`);
    if (journeys.includes(f) && /\bcheck\s*\(/.test(text)) usesCheck = true;
  }

  // K6-5 hosts of URL literals
  let targets = null;
  try { targets = loadTargets(root, {}); } catch (e) { errors.push(`K6-5 qa-targets.json: ${e.message}`); }
  if (targets) {
    for (const f of [...code, ...(fs.existsSync(path.join(root, 'scripts/lib/stack.mjs')) ? ['scripts/lib/stack.mjs'] : [])]) {
      read(f).split('\n').forEach((l, i) => {
        for (const m of stripComments(l).matchAll(/\b(?:https?|wss?):\/\/[^\s'"`)\]]+/g)) {
          if (/[${}<>]/.test(m[0])) continue;
          if (!targets.targets.length || !isAllowed(m[0], targets)) errors.push(`K6-5 ${f}:${i + 1}: URL ${m[0]} ngoài danh sách đích của qa-targets.json (C-47)`);
        }
      });
    }
  }

  // K6-3, K6-4 per feature
  const qa = path.join(root, 'qa-runs');
  const list = features ?? (fs.existsSync(qa) ? fs.readdirSync(qa, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(qa, d.name, 'scenarios.csv'))).map((d) => d.name) : []);
  for (const feature of list) {
    const base = `qa-runs/${feature}`;
    if (!fs.existsSync(path.join(root, base, 'scenarios.csv')) || !fs.existsSync(path.join(root, base, 'nfr.csv'))) {
      errors.push(`K6-3 ${base}: thiếu scenarios.csv hay nfr.csv`);
      continue;
    }
    let nfr, scn;
    try { nfr = parseNfr(read(`${base}/nfr.csv`)); scn = parseScenarios(read(`${base}/scenarios.csv`)); } catch (e) { errors.push(`K6-3 ${base}: ${e.message}`); continue; }
    const used = new Set();
    for (const row of scn) {
      try {
        buildScenario(row, row.shape);
        const { thresholds } = buildThresholds(nfr, row, row.shape);
        listIds(row.nfr_ids).forEach((x) => used.add(x));
        if (!listIds(row.nfr_ids).length) { warns.push(`${base}/scenarios.csv ${row.id}: không chấm NFR nào (chỉ ngưỡng an toàn của canary); ghi "không chấm điểm" ở notes`); continue; }
        if (usesCheck && !Object.keys(thresholds).some((k) => k === 'checks' || k.startsWith('checks{'))) errors.push(`K6-4 ${base}/scenarios.csv ${row.id}: hành trình có check() nhưng kịch bản không có threshold trên checks (thêm dòng NFR metric checks)`);
      } catch (e) {
        errors.push(`K6-3 ${base}/scenarios.csv: ${e.message}`);
      }
    }
    for (const r of nfr) if (String(r.approved).toLowerCase() === 'yes' && !used.has(r.id)) warns.push(`${base}/nfr.csv ${r.id}: đã duyệt nhưng không kịch bản nào chấm`);
  }
  return { errors, warns, features: list };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  const res = checkK6({ features: arg ? [arg] : undefined });
  for (const e of res.errors) console.log(`❌ ${e}`);
  for (const w of res.warns) console.log(`⚠️  ${w}`);
  console.log(`check-k6: ${res.errors.length} lỗi, ${res.warns.length} cảnh báo (feature: ${res.features.join(', ') || 'không có'})`);
  process.exit(res.errors.length ? 1 : 0);
}
