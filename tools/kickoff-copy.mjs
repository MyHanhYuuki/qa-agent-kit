#!/usr/bin/env node
// Copy the kit into a new project for one topic (no dependencies).
// Usage: node tools/kickoff-copy.mjs --topic=<topic> --to=<project dir> [--dry-run] [--force]
//   --dry-run  print the plan, write nothing
//   --force    overwrite files that already exist in the project (default: stop and list them)
// Follows the copy table of core/kickoff-checklist-core.md section 2 (AGENTS.md section 3):
//   agents: intake (every topic) + the "Agent tham gia" label of pipeline-<topic>.md -> .claude/agents/, shared agents get
//   the topic tool layer appended to tools: (mcp-<topic>.md section 3, or tooling-<topic>.md section 7; CK-KICKOFF-21);
//   commands/qa-orchestrator-<topic>.md -> .claude/commands/qa-orchestrator.md; core and topic md -> docs/qa-kit/;
//   folder READMEs -> docs/qa-kit/readme-*.md; map frame -> docs/qa-kit/README.md (placeholders filled);
//   base topic ("Topic nền" label) md and starter first, then the topic starter on top (dotfiles included).
// Prints relative paths only and writes no machine path into any file. Check the result with
//   node tools/check-kit.mjs --project=<project dir>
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
const KNOWN = ['help', 'topic', 'to', 'dry-run', 'force'];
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
function kitVersion() {
  const v = (read('CHANGELOG.md').match(/^- \*\*Phiên bản hiện tại\*\*:\s*(v\d+\.\d+\.\d+)/m) ?? [])[1];
  if (!v) { console.error('Không đọc được phiên bản kit ở CHANGELOG.md'); process.exit(1); }
  return v;
}
function mapText(hasStarter) {
  const m = read('core/template-qa-kit-map-core.md').match(/^````markdown\n([\s\S]*?)\n````$/m);
  if (!m) { console.error('core/template-qa-kit-map-core.md: không thấy khối khung'); process.exit(1); }
  let t = m[1].replaceAll('<vX.Y.Z>', kitVersion()).replaceAll('<topic>', TOPIC).replaceAll('<số agent>', String(AGENTS.length));
  if (!hasStarter) t = t.split('\n').filter((l) => !l.includes(`readme-starter-${TOPIC}.md`)).join('\n');
  return t + '\n';
}

// ---------- plan: [destination, {src} | {text}] ----------
const plan = new Map();
const put = (dest, item) => plan.set(dest, item); // later entries overwrite earlier ones (topic starter over base starter)
for (const a of AGENTS) put(`.claude/agents/${a}.md`, { src: `agents/${a}.md`, text: mergeTools(read(`agents/${a}.md`), a) });
put('docs/qa-kit/readme-agents.md', { src: 'agents/README.md' });
if (!exists(`commands/qa-orchestrator-${TOPIC}.md`)) { console.error(`Thiếu commands/qa-orchestrator-${TOPIC}.md`); process.exit(1); }
put('.claude/commands/qa-orchestrator.md', { src: `commands/qa-orchestrator-${TOPIC}.md` });
put('docs/qa-kit/readme-commands.md', { src: 'commands/README.md' });
for (const f of mdOf('core')) {
  const n = path.posix.basename(f);
  if (n === 'README.md') put('docs/qa-kit/readme-core.md', { src: f });
  else if (n !== 'template-qa-kit-map-core.md') put(`docs/qa-kit/${n}`, { src: f });
}
const starterFiles = (t) => walk(`topics/${t}/starter`).filter((f) => f !== `topics/${t}/starter/README.md`);
if (BASE) {
  for (const f of mdOf(`topics/${BASE}`)) {
    const n = path.posix.basename(f);
    if (n === 'README.md' || /^(pipeline|setup-env|example)-/.test(n)) continue;
    put(`docs/qa-kit/${n}`, { src: f });
  }
  for (const f of starterFiles(BASE)) put(f.slice(`topics/${BASE}/starter/`.length), { src: f });
}
for (const f of mdOf(`topics/${TOPIC}`)) {
  const n = path.posix.basename(f);
  put(n === 'README.md' ? `docs/qa-kit/readme-${TOPIC}.md` : `docs/qa-kit/${n}`, { src: f });
}
const hasStarter = exists(`topics/${TOPIC}/starter`);
if (exists(`topics/${TOPIC}/starter/README.md`)) put(`docs/qa-kit/readme-starter-${TOPIC}.md`, { src: `topics/${TOPIC}/starter/README.md` });
for (const f of starterFiles(TOPIC)) put(f.slice(`topics/${TOPIC}/starter/`.length), { src: f });
put('docs/qa-kit/README.md', { src: 'core/template-qa-kit-map-core.md', text: mapText(hasStarter) });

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
  const tag = item.text !== undefined && item.src.startsWith('agents/') && item.text !== read(item.src) ? '  (ghép tools: của topic)' : item.src === 'core/template-qa-kit-map-core.md' ? '  (điền khung bản đồ)' : '';
  console.log(`${d}  <-  ${item.src}${tag}`);
  if (DRY) continue;
  const out = path.join(DEST, d);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (item.text !== undefined) fs.writeFileSync(out, item.text, 'utf8');
  else fs.copyFileSync(path.join(ROOT, item.src), out);
}
console.log(`${DRY ? 'Dự kiến' : 'Đã copy'} ${dests.length} file; topic ${TOPIC}${BASE ? `, topic nền ${BASE}` : ''}; ${AGENTS.length} agent; lớp công cụ: ${layer ? layer.file : 'không có'}${clash.length ? `; ${clash.length} file đã có ${FORCE ? 'bị ghi đè' : '(chạy thật sẽ dừng)'}` : ''}`);
console.log('Kiểm: node tools/check-kit.mjs --project=<thư mục đồ án>');
