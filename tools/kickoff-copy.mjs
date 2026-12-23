#!/usr/bin/env node
// Copy the kit into a new project for one topic (no dependencies).
// Usage: node tools/kickoff-copy.mjs --topic=<topic> --to=<project dir> [--name=<package name>] [--dry-run] [--force]
//   --name     package name written into the starter package.json / package-lock.json / pyproject.toml in place of the placeholder
//              <ten-do-an>; default: the project folder name made npm-safe (lowercase, other characters -> "-")
//   --dry-run  print the plan, write nothing
//   --force    overwrite files that already exist in the project (default: stop and list them)
// Follows the copy table of core/kickoff-checklist-core.md section 2 (AGENTS.md section 3):
//   agents: intake (every topic) + the "Agent tham gia" label of pipeline-<topic>.md -> .claude/agents/, shared agents get
//   the topic tool layer appended to tools: (mcp-<topic>.md section 3, or tooling-<topic>.md section 7; CK-KICKOFF-21);
//   commands/qa-orchestrator-<topic>.md -> .claude/commands/qa-orchestrator.md (kit version label filled in its state template);
//   core and topic md -> docs/qa-kit/;
//   folder READMEs -> docs/qa-kit/readme-*.md; map frame -> docs/qa-kit/README.md (placeholders filled);
//   base topic ("Topic nền" label) md and starter first, then the topic starter on top (dotfiles included).
// Kit version label (pipeline-principles-core.md section 7), filled into the map and the orchestrator state template and
// printed for CLAUDE.md and ai-log #1: vX.Y.Z when HEAD is exactly at tag kit-vX.Y.Z and the copied paths have no
// uncommitted change; otherwise <in-progress version of CHANGELOG.md "## vA.B.C (đang làm)">-dev+<sha7>, with ".dirty"
// appended when a copied path has an uncommitted change (the copy goes on: the kit's own trial copies run on such trees).
// Prints relative paths only and writes no machine path into any file. Check the result with
//   node tools/check-kit.mjs --project=<project dir>
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => {
  const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return undefined;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const KNOWN = ['help', 'topic', 'to', 'name', 'dry-run', 'force'];
for (const a of args) if (!a.startsWith('--') || !KNOWN.includes(a.slice(2).split('=')[0])) { console.error(`Cờ lạ: ${a} (xem --help)`); process.exit(2); }
if (opt('help')) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1).filter((l) => l.startsWith('//')).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const TOPIC = opt('topic'), TO = opt('to'), DRY = !!opt('dry-run'), FORCE = !!opt('force');
if (typeof TOPIC !== 'string' || typeof TO !== 'string' || !TOPIC || !TO) { console.error('Cần --topic=<topic> và --to=<thư mục đồ án> (xem --help)'); process.exit(2); }
const topicDir = path.join(ROOT, 'topics', TOPIC);
if (!fs.existsSync(path.join(topicDir, `pipeline-${TOPIC}.md`))) { console.error(`Không có topic "${TOPIC}" (thiếu topics/${TOPIC}/pipeline-${TOPIC}.md)`); process.exit(2); }
const DEST = path.resolve(TO);
if (DEST === ROOT || DEST.startsWith(ROOT + path.sep)) { console.error('Thư mục đồ án không được nằm trong repo kit'); process.exit(2); }

// npm package name (CK-KICKOFF-11): explicit --name must already be valid; the folder name is normalised.
const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const NAME_ARG = opt('name');
if (NAME_ARG !== undefined && (typeof NAME_ARG !== 'string' || !NPM_NAME.test(NAME_ARG) || NAME_ARG.length > 214)) {
  console.error(`--name "${NAME_ARG}" không phải tên gói npm hợp lệ (chữ thường, số, - . _ ~; tối đa 214 ký tự)`);
  process.exit(2);
}
const PKG_NAME = typeof NAME_ARG === 'string' ? NAME_ARG : path.basename(DEST).toLowerCase().replace(/[^a-z0-9-._~]+/g, '-').replace(/^[-._]+|-+$/g, '').slice(0, 214);
if (!NPM_NAME.test(PKG_NAME)) { console.error(`Không suy được tên gói npm từ tên thư mục "${path.basename(DEST)}": thêm --name=<tên-gói>`); process.exit(2); }
const PKG_PLACEHOLDER = '"<ten-do-an>"';
const withName = (src) => read(src).replaceAll(PKG_PLACEHOLDER, JSON.stringify(PKG_NAME));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r/g, '');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const label = (text, name) => (text.match(new RegExp(`^- \\*\\*${name}\\*\\*:\\s*(.*)$`, 'm')) ?? [])[1];
function walk(relDir) {
  const acc = [];
  const w = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const q = `${d}/${e.name}`; if (e.isDirectory()) w(q); else acc.push(q); } };
  if (exists(relDir)) w(relDir);
  return acc.sort();
}
const mdOf = (relDir) => fs.readdirSync(path.join(ROOT, relDir)).filter((f) => f.endsWith('.md')).sort().map((f) => `${relDir}/${f}`);

// ---------- topic labels ----------
const pipeline = read(`topics/${TOPIC}/pipeline-${TOPIC}.md`);
const topicAgents = (label(pipeline, 'Agent tham gia') ?? '').split('+')[0].split(',').map((x) => x.trim()).filter(Boolean);
if (!topicAgents.length) { console.error(`pipeline-${TOPIC}.md thiếu nhãn "Agent tham gia"`); process.exit(1); }
const BASE = ((label(pipeline, 'Topic nền') ?? '').match(/`([^`]+)`/) ?? [])[1] ?? null;
if (BASE && !exists(`topics/${BASE}/pipeline-${BASE}.md`)) { console.error(`Topic nền "${BASE}" không có trong kit`); process.exit(1); }
const AGENTS = ['intake', ...topicAgents.filter((a) => a !== 'intake')];
for (const a of AGENTS) if (!exists(`agents/${a}.md`)) { console.error(`Thiếu agents/${a}.md`); process.exit(1); }

// ---------- topic tool layer (same parsing as check-kit.mjs toolLayer) ----------
function cells(row) {
  const res = []; let cur = '', tick = false;
  for (const ch of row.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (ch === '`') tick = !tick;
    if (ch === '|' && !tick) { res.push(cur.trim()); cur = ''; } else cur += ch;
  }
  res.push(cur.trim());
  return res;
}
function toolLayer(t) {
  for (const [f, h] of [[`topics/${t}/mcp-${t}.md`, '## 3.'], [`topics/${t}/tooling-${t}.md`, '## 7.']]) {
    if (!exists(f)) continue;
    const lines = read(f).split('\n');
    const from = lines.findIndex((l) => l.startsWith(h));
    if (from < 0) continue;
    let to = lines.findIndex((l, i) => i > from && /^## /.test(l));
    if (to < 0) to = lines.length;
    const sec = lines.slice(from, to);
    const hi = sec.findIndex((l, i) => /^\|/.test(l) && cells(l)[0] === 'Agent' && /^\|[\s:|-]+\|$/.test(sec[i + 1] ?? ''));
    if (hi < 0) continue;
    const prefix = (sec.join('\n').match(/`(mcp__[A-Za-z0-9_-]+?__)`/) ?? [])[1] ?? '';
    const tools = {};
    for (let i = hi + 2; i < sec.length && /^\|/.test(sec[i]); i++) {
      const c = cells(sec[i]);
      tools[c[0]] = c[1] === 'Không có' ? [] : [...c[1].matchAll(/`([^`]+)`/g)].map((x) => (x[1].startsWith('mcp__') ? x[1] : prefix + x[1]));
    }
    return { file: f, tools };
  }
  return null;
}
const layer = toolLayer(TOPIC) ?? (BASE ? toolLayer(BASE) : null);
function mergeTools(text, agent) {
  return text.replace(/^tools:\s*(.*)$/m, (line, list) => {
    const base = list.split(',').map((x) => x.trim()).filter(Boolean);
    if (base.some((x) => x.startsWith('mcp__'))) return line; // tool-bound agent keeps its kit tools: line
    const add = (layer?.tools[agent] ?? []).filter((x) => !base.includes(x));
    return add.length ? `tools: ${[...base, ...add].join(', ')}` : line;
  });
}

// ---------- map frame (core/template-qa-kit-map-core.md) ----------
// Version label of the kit build being copied (see the header). Needs git: without it the label cannot be traced back.
const LABEL_RE = /^v\d+\.\d+\.\d+(?:-dev\+[0-9a-f]{7,40}(?:\.dirty)?)?$/;
function kitLabel(srcs) {
  const git = (...a) => spawnSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' });
  const head = git('rev-parse', '--short=7', 'HEAD');
  if (head.status !== 0) { console.error('Không xác định được nhãn phiên bản kit: repo kit cần git (pipeline-principles-core.md mục 7)'); process.exit(1); }
  const sha = head.stdout.trim();
  const st = git('status', '--porcelain', '--untracked-files=all', '--', ...srcs);
  if (st.status !== 0) { console.error('git status lỗi: không xác định được nhãn phiên bản kit'); process.exit(1); }
  const dirty = st.stdout.trim() !== '';
  const tag = git('tag', '--points-at', 'HEAD').stdout.split('\n').map((x) => x.trim()).find((x) => /^kit-v\d+\.\d+\.\d+$/.test(x));
  if (tag && !dirty) return tag.slice('kit-'.length);
  const cl = read('CHANGELOG.md');
  const base = (cl.match(/^## (v\d+\.\d+\.\d+) \(đang làm\)/m) ?? cl.match(/^- \*\*Phiên bản hiện tại\*\*:\s*(v\d+\.\d+\.\d+)/m) ?? [])[1];
  if (!base) { console.error('Không đọc được phiên bản ở CHANGELOG.md (tiêu đề "## vA.B.C (đang làm)" hoặc nhãn "Phiên bản hiện tại")'); process.exit(1); }
  return `${base}-dev+${sha}${dirty ? '.dirty' : ''}`;
}
function mapText(hasStarter) {
  const m = read('core/template-qa-kit-map-core.md').match(/^````markdown\n([\s\S]*?)\n````$/m);
  if (!m) { console.error('core/template-qa-kit-map-core.md: không thấy khối khung'); process.exit(1); }
  let t = m[1].replaceAll('<topic>', TOPIC).replaceAll('<số agent>', String(AGENTS.length));
  if (!hasStarter) t = t.split('\n').filter((l) => !l.includes(`readme-starter-${TOPIC}.md`)).join('\n');
  return t + '\n';
}

// ---------- plan: [destination, {src} | {text}] ----------
const plan = new Map();
const put = (dest, item) => plan.set(dest, item); // later entries overwrite earlier ones (topic starter over base starter)
for (const a of AGENTS) put(`.claude/agents/${a}.md`, { src: `agents/${a}.md`, text: mergeTools(read(`agents/${a}.md`), a) });
put('docs/qa-kit/readme-agents.md', { src: 'agents/README.md' });
if (!exists(`commands/qa-orchestrator-${TOPIC}.md`)) { console.error(`Thiếu commands/qa-orchestrator-${TOPIC}.md`); process.exit(1); }
// The state template of the command and the map carry <vX.Y.Z>; the copy fills the kit version label once the plan is
// known (the label depends on the copied paths; lesson W2, CK-KICKOFF-07).
put('.claude/commands/qa-orchestrator.md', { src: `commands/qa-orchestrator-${TOPIC}.md`, text: read(`commands/qa-orchestrator-${TOPIC}.md`), version: true });
put('docs/qa-kit/readme-commands.md', { src: 'commands/README.md' });
for (const f of mdOf('core')) {
  const n = path.posix.basename(f);
  if (n === 'README.md') put('docs/qa-kit/readme-core.md', { src: f });
  else if (n !== 'template-qa-kit-map-core.md') put(`docs/qa-kit/${n}`, { src: f });
}
// package.json / package-lock.json / pyproject.toml get the package name; every other starter file is copied byte for byte.
const starterItem = (f) => (/(^|\/)(package(-lock)?\.json|pyproject\.toml)$/.test(f) && read(f).includes(PKG_PLACEHOLDER) ? { src: f, text: withName(f), named: true } : { src: f });
const starterFiles = (t) => walk(`topics/${t}/starter`).filter((f) => f !== `topics/${t}/starter/README.md`);
if (BASE) {
  for (const f of mdOf(`topics/${BASE}`)) {
    const n = path.posix.basename(f);
    if (n === 'README.md' || /^(pipeline|setup-env|example)-/.test(n)) continue;
    put(`docs/qa-kit/${n}`, { src: f });
  }
  for (const f of starterFiles(BASE)) put(f.slice(`topics/${BASE}/starter/`.length), starterItem(f));
}
for (const f of mdOf(`topics/${TOPIC}`)) {
  const n = path.posix.basename(f);
  put(n === 'README.md' ? `docs/qa-kit/readme-${TOPIC}.md` : `docs/qa-kit/${n}`, { src: f });
}
const hasStarter = exists(`topics/${TOPIC}/starter`);
if (exists(`topics/${TOPIC}/starter/README.md`)) put(`docs/qa-kit/readme-starter-${TOPIC}.md`, { src: `topics/${TOPIC}/starter/README.md` });
for (const f of starterFiles(TOPIC)) put(f.slice(`topics/${TOPIC}/starter/`.length), starterItem(f));
put('docs/qa-kit/README.md', { src: 'core/template-qa-kit-map-core.md', text: mapText(hasStarter), version: true });
const LABEL = kitLabel([...new Set([...plan.values()].map((x) => x.src))]);
if (!LABEL_RE.test(LABEL)) { console.error(`Nhãn phiên bản kit "${LABEL}" sai dạng`); process.exit(1); }
for (const item of plan.values()) if (item.version) item.text = item.text.replaceAll('<vX.Y.Z>', LABEL);

// ---------- conflicts, then write ----------
const dests = [...plan.keys()].sort();
const clash = dests.filter((d) => fs.existsSync(path.join(DEST, d)));
if (clash.length && !FORCE && !DRY) {
  console.error(`Dừng: ${clash.length} file đã có ở đồ án (thêm --force để ghi đè):`);
  for (const d of clash) console.error(`  ${d}`);
  process.exit(1);
}
for (const d of dests) {
  const item = plan.get(d);
  const tag = item.text !== undefined && item.src.startsWith('agents/') && item.text !== read(item.src) ? '  (ghép tools: của topic)' : item.src === 'core/template-qa-kit-map-core.md' ? '  (điền khung bản đồ)' : item.named ? `  (tên gói ${PKG_NAME})` : '';
  console.log(`${d}  <-  ${item.src}${tag}`);
  if (DRY) continue;
  const out = path.join(DEST, d);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (item.text !== undefined) fs.writeFileSync(out, item.text, 'utf8');
  else fs.copyFileSync(path.join(ROOT, item.src), out);
}
console.log(`${DRY ? 'Dự kiến' : 'Đã copy'} ${dests.length} file; topic ${TOPIC}${BASE ? `, topic nền ${BASE}` : ''}; tên gói ${PKG_NAME}; ${AGENTS.length} agent; lớp công cụ: ${layer ? layer.file : 'không có'}${clash.length ? `; ${clash.length} file đã có ${FORCE ? 'bị ghi đè' : '(chạy thật sẽ dừng)'}` : ''}`);
console.log(`Phiên bản kit: ${LABEL} (ghi vào dòng **Phiên bản kit** của CLAUDE.md và mục #1 của docs/ai-log.md; CK-KICKOFF-12, 13)`);
console.log('Kiểm: node tools/check-kit.mjs --project=<thư mục đồ án>');
