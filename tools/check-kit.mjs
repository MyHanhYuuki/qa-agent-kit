#!/usr/bin/env node
// Kit checker for qa-agent-kit (no dependencies).
// Usage:
//   node tools/check-kit.mjs --help          print this usage and exit
//   node tools/check-kit.mjs                 run K1-K20, K22-K25, print a compact summary, exit 1 on any error (Lỗi)
//   node tools/check-kit.mjs --stats         also print the counts (rules, lessons, CK items, conflicts, agents, diagrams;
//                                            one row per topic for rules, lessons, agents, checklist families, diagrams)
//   node tools/check-kit.mjs --verbose       print every warning (default: first 10 per rule)
//   node tools/check-kit.mjs --mermaid=<dir> also parse every Mermaid block with mermaid + jsdom found in <dir>
//                                            (<dir> is a node_modules folder; or set KIT_MERMAID_MODULES)
//   node tools/check-kit.mjs --source-p=<dir> K13: compare bullets / table rows of source P with the kit (warnings)
//   node tools/check-kit.mjs --project=<dir>  check a REAL project made from the kit: ONLY K21 runs (files copied per the
//                                            copy table, links inside the project, machine paths, kit-only references);
//                                            K1-K20, K22-K25 are not run in this mode; <dir> = project root
//   --source-p and --project need a value (--name=<dir>); without one the checker stops with exit 2
// Rules K1-K15 follow the PM guide of v0.1 (section 6.3); K16-K18 come from owner decisions 18 and 22;
// K19-K21 come from the v0.1 reviews (codes and decisions defined, project doc layout, real copy check); K22, K23 and the
// multi-topic reading come from the PM guide of v0.2 (section 1.8); K24 (voice and removed sources: errors on the name
// of a removed outside source, its repo names and known chat quotes, in every md/mjs/js/ts file incl. reviews/) comes
// from the pre-publication edit of v0.2.0 (CLAUDE.md "Văn phong"), plus step-bound placeholders in files that dictate
// how project documents are worded (lesson W15); K25 (starter runs right after the copy: lockfile,
// relative imports resolve, no name of the old sample system) comes from the trial kickoff of cluster 8-0 (R8-04, R8-05).
// Per-topic facts are read from each topic, never hard-coded, so a new topic needs no edit here:
//   pipeline-<topic>.md labels **Mã topic** (`XX-nn` rules, `LXX-nn` lessons), **Topic nền**, **Agent tham gia**,
//   **Tác động lên đích** ("có …" turns K22 on); tooling-<topic>.md section 2 label **Thư mục bỏ qua** (K21),
//   section 5 code blocks (machine-readable frames, K9), section 6 (files the topic starter overwrites, K17; label
//   **Tên hệ thống cũ**, names that must not stay in the starter, K25).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => {
  const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return undefined;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const VERBOSE = !!opt('verbose');
const STATS = !!opt('stats');
const MERMAID_DIR = opt('mermaid') === true ? process.env.KIT_MERMAID_MODULES : opt('mermaid') ?? process.env.KIT_MERMAID_MODULES;
const WANT_MERMAID = opt('mermaid') !== undefined;
const SOURCE_P = opt('source-p');
const PROJECT = typeof opt('project') === 'string' ? path.resolve(opt('project')) : null;
for (const name of ['source-p', 'project']) {
  if (opt(name) === true || opt(name) === '') { console.error(`Cờ --${name} cần giá trị: --${name}=<thư mục> (xem --help)`); process.exit(2); }
}
if (opt('help') || args.includes('-h')) {
  const all = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  const head = all.slice(0, all.findIndex((l) => l.startsWith('// ---'))).filter((l) => l.startsWith('//'));
  console.log(head.map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const KNOWN_OPTS = ['help', 'verbose', 'stats', 'mermaid', 'source-p', 'project'];
for (const a of args) if (a.startsWith('--') && !KNOWN_OPTS.includes(a.slice(2).split('=')[0])) { console.error(`Cờ lạ: ${a} (xem --help)`); process.exit(2); }

// ---------- rule table ----------
const RULES = {
  K1: 'Mở đầu: tiêu đề, 1 câu, 3–6 nhãn, ≤ 85 từ',
  K2: 'LF, không CRLF',
  K3: 'Emoji ngoài ✅ ❌ ⚠️',
  K4: 'Link và anchor (ở kit và bản copy giả lập)',
  K5: 'Riêng tư: đường dẫn máy, email, chuỗi giống khoá',
  K6: 'Mã C / LC / mã topic / CK: trùng, tiền tố trùng, mã trỏ tới không có',
  K7: 'Tiêu đề khung cũ theo nguồn',
  K8: 'Số liệu ghi trong file khớp số đếm',
  K9: 'Agent: file, frontmatter, bảng công cụ, khuôn máy đọc',
  K10: 'Bảng: dòng bị cắt, ô > 300 ký tự',
  K11: 'Thân bài agent dài hơn thân bài P quá 20% (hay trần đã duyệt)',
  K12: 'Phủ nguồn ở sources-core mục 2',
  K13: 'Câu nguyên văn của P có trong kit',
  K14: 'Sơ đồ Mermaid',
  K15: 'Mức phát hiện bằng chữ, luật lượt 2, tên bước review',
  K16: 'README thư mục và bảng file',
  K17: 'Đích copy sang đồ án không trùng',
  K18: 'Tên topic, tên agent cũ',
  K19: 'Quyết định chủ kit, mã soát được trích có định nghĩa',
  K20: 'Trình bày thân bài như máy kiểm tài liệu của đồ án',
  K21: 'Bản copy thật của đồ án (--project)',
  K22: 'Topic tác động lên đích: URL mặc định cục bộ, check-target',
  K23: 'Mã chuẩn ngoài có năm, tiền tố kit khác mã chuẩn',
  K24: 'Văn phong và nguồn cấm',
  K25: 'Code mẫu chạy được sau copy: lockfile, import, tên cũ',
};
const out = Object.fromEntries(Object.keys(RULES).map((k) => [k, { err: [], warn: [], info: [] }]));
const err = (k, where, msg) => out[k].err.push(`${where}: ${msg}`);
const warn = (k, where, msg) => out[k].warn.push(`${where}: ${msg}`);
const info = (k, msg) => out[k].info.push(msg);

// ---------- files ----------
// .py, .toml, .sql: Python starter (database-sql); .csv: frames and data of the starters; .in, .lock, .python-version:
// requirements.in / requirements.lock of a uv-locked Python starter, .ini its pytest.ini (api-fuzzing-schemathesis); .conf: hand-written
// server configs of a starter (nginx), checked for line endings, privacy and target defaults like code.
const TEXT_EXT = new Set(['.md', '.mjs', '.js', '.ts', '.json', '.yml', '.yaml', '.txt', '.py', '.toml', '.sql', '.csv', '.in', '.lock', '.conf', '.ini']);
const TEXT_NAMES = new Set(['.gitignore', '.gitattributes', '.env.example', '.python-version']);
function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else acc.push(path.relative(ROOT, p).split(path.sep).join('/'));
  }
  return acc;
}
const ALL = walk(ROOT).sort();
const isText = (f) => TEXT_EXT.has(path.extname(f)) || TEXT_NAMES.has(path.basename(f));
const TEXT = ALL.filter(isText);
const MD = ALL.filter((f) => f.endsWith('.md'));
const raw = new Map(TEXT.map((f) => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));
const linesOf = (f) => raw.get(f).replace(/\r/g, '').split('\n');
const DIRS = [...new Set(ALL.map((f) => path.posix.dirname(f)))];
const isDir = (d) => d === '.' || DIRS.some((x) => x === d || x.startsWith(d + '/'));
const TOPICS = DIRS.filter((d) => /^topics\/[^/]+$/.test(d)).map((d) => d.split('/')[1]);
const AGENT_FILES = ALL.filter((f) => /^agents\/[^/]+\.md$/.test(f) && !f.endsWith('/README.md'));
const AGENTS = AGENT_FILES.map((f) => path.posix.basename(f, '.md'));
// Shared agents (not bound to a tool, decision 7, 21): no mcp__ in tools: at the kit, the topic tool layer is merged at
// copy (CK-KICKOFF-21, tools/kickoff-copy.mjs). intake is copied for every topic (decision 30).
const SHARED_AGENTS = ['intake', 'project-manager', 'test-design', 'test-impl', 'bug-reporter', 'qa-reviewer'];
const ALWAYS_COPIED = ['intake'];
const ORCH_FILES = ALL.filter((f) => /^commands\/qa-orchestrator-[^/]+\.md$/.test(f));

// ---------- per-topic facts (labels of pipeline-<topic>.md; tooling-<topic>.md sections) ----------
const label = (f, name) => {
  const l = raw.has(f) && linesOf(f).find((x) => x.startsWith(`- **${name}**:`));
  return l ? l.replace(/^- \*\*[^*]+\*\*:\s*/, '') : null;
};
const TOPIC = Object.fromEntries(TOPICS.map((t) => {
  const pf = `topics/${t}/pipeline-${t}.md`, tf = `topics/${t}/tooling-${t}.md`;
  const prefixes = [...(label(pf, 'Mã topic') ?? '').matchAll(/`([A-Z]+)-nn`/g)].map((m) => m[1]);
  const s2 = raw.has(tf) && section(tf, '## 2.');
  const s6 = raw.has(tf) && section(tf, '## 6.');
  const oldNames = s6 ? [...((s6.text.match(/^- \*\*Tên hệ thống cũ\*\*:(.*)$/m) ?? [])[1] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [];
  const skip = s2 ? [...((s2.text.match(/^- \*\*Thư mục bỏ qua\*\*:(.*)$/m) ?? [])[1] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1].replace(/\/$/, '')) : [];
  return [t, {
    pipeline: pf, tooling: tf,
    rule: prefixes[0] ?? null, lesson: prefixes[1] ?? null,
    base: ((label(pf, 'Topic nền') ?? '').match(/`([^`]+)`/) ?? [])[1] ?? null,
    agents: (label(pf, 'Agent tham gia') ?? '').split('+')[0].split(',').map((x) => x.trim()).filter(Boolean),
    impact: /^có(?!\p{L})/iu.test(label(pf, 'Tác động lên đích') ?? ''),
    skip, oldNames,
  }];
}));

// Fence mask: true for lines inside ``` / ~~~ blocks (fence lines included).
function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let open = null;
  lines.forEach((l, i) => {
    const m = l.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (open) {
      mask[i] = true;
      if (m && m[1][0] === open[0] && m[1].length >= open.length && m[2].trim() === '') open = null;
    } else if (m) {
      mask[i] = true;
      open = m[1];
    }
  });
  return mask;
}
const stripInlineCode = (s) => s.replace(/`+[^`]*`+/g, (x) => ' '.repeat(x.length));
const loc = (f, i) => `${f}:${i + 1}`;

// Split a table row into cells (pipes inside backticks or escaped do not split).
function cells(row) {
  const res = [];
  let cur = '', tick = false;
  const s = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '\\|'; i++; continue; }
    if (c === '`') tick = !tick;
    if (c === '|' && !tick) { res.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  res.push(cur.trim());
  return res;
}
// Tables of a md file: [{start, header:[...], rows:[{i, cells}]}]
function tables(f) {
  const lines = linesOf(f), mask = fenceMask(lines), res = [];
  for (let i = 0; i < lines.length; i++) {
    if (mask[i] || !/^\s*\|/.test(lines[i]) || !/^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? '')) continue;
    const t = { start: i, header: cells(lines[i]), rows: [] };
    let j = i + 2;
    for (; j < lines.length && /^\s*\|/.test(lines[j]) && !mask[j]; j++) t.rows.push({ i: j, cells: cells(lines[j]) });
    res.push(t);
    i = j - 1;
  }
  return res;
}
// Headings and GitHub-style anchors.
const plainHeading = (h) => h.replace(/`/g, '').replace(/\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
const slug = (h) => plainHeading(h).trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
const anchorCache = new Map();
function anchors(f) {
  if (anchorCache.has(f)) return anchorCache.get(f);
  const lines = linesOf(f), mask = fenceMask(lines), seen = new Map(), set = new Set();
  lines.forEach((l, i) => {
    const m = !mask[i] && l.match(/^#{1,6}\s+(.*)$/);
    if (!m) return;
    const base = slug(m[1]);
    const n = seen.get(base) ?? 0;
    set.add(n ? `${base}-${n}` : base);
    seen.set(base, n + 1);
  });
  anchorCache.set(f, set);
  return set;
}
// Section of a md file by heading prefix ("## 3."), returns {from, to} line indexes.
function section(f, prefix) {
  const lines = linesOf(f);
  const from = lines.findIndex((l) => l.startsWith(prefix));
  if (from < 0) return null;
  const level = prefix.match(/^#+/)[0].length;
  let to = lines.length;
  for (let i = from + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) { to = i; break; }
  }
  return { from, to, text: lines.slice(from, to).join('\n') };
}

// ---------- copy simulation (kickoff-checklist-core.md section 2, owner decision 22) ----------
// Returns the path a kit file gets in a project of topic `t`, or null when it stays in the kit.
function copyDest(f, t) {
  let m;
  if (f === 'agents/README.md') return 'docs/qa-kit/readme-agents.md';
  if ((m = f.match(/^agents\/([^/]+\.md)$/))) return `.claude/agents/${m[1]}`;
  if (f === 'commands/README.md') return 'docs/qa-kit/readme-commands.md';
  // One orchestrator command per topic, renamed at copy so every project types /qa-orchestrator (owner decision 24).
  if ((m = f.match(/^commands\/qa-orchestrator-([^/]+)\.md$/))) return m[1] === t ? '.claude/commands/qa-orchestrator.md' : null;
  if ((m = f.match(/^commands\/([^/]+\.md)$/))) return `.claude/commands/${m[1]}`;
  if (f === 'core/README.md') return 'docs/qa-kit/readme-core.md';
  if (f === 'core/template-qa-kit-map-core.md') return 'docs/qa-kit/README.md';
  if ((m = f.match(/^core\/([^/]+\.md)$/))) return `docs/qa-kit/${m[1]}`;
  if ((m = f.match(/^topics\/([^/]+)\/(.+)$/))) {
    const rest = m[2];
    // Base topic (label **Topic nền**): its docs except pipeline-, setup-env-, example-, README; its starter first, the
    // topic starter overwrites (K17 checks the overwritten names are listed in tooling-<topic>.md section 6).
    if (TOPIC[t]?.base && m[1] === TOPIC[t].base) {
      if (rest.startsWith('starter/')) return rest === 'starter/README.md' ? null : rest.slice('starter/'.length);
      return /^[^/]+\.md$/.test(rest) && !/^(README\.md|pipeline-|setup-env-|example-)/.test(rest) ? `docs/qa-kit/${rest}` : null;
    }
    if (m[1] !== t) return null;
    if (rest === 'README.md') return `docs/qa-kit/readme-${t}.md`;
    if (rest === 'starter/README.md') return `docs/qa-kit/readme-starter-${t}.md`;
    if (rest.startsWith('starter/')) return rest.slice('starter/'.length);
    if (/^[^/]+\.md$/.test(rest)) return `docs/qa-kit/${rest}`;
    return null;
  }
  return null; // root files, tools/, reviews/, topics/README.md stay in the kit
}

// ======================= K1 opening =======================
for (const f of MD) {
  if (f === 'CLAUDE.md') continue;
  const lines = linesOf(f);
  let i = 0;
  if (lines[0] === '---') { i = lines.indexOf('---', 1) + 1; }
  while (i < lines.length && lines[i].trim() === '') i++;
  if (!/^# \S/.test(lines[i] ?? '')) { err('K1', loc(f, i), 'thiếu tiêu đề `# …` ở đầu file'); continue; }
  i++;
  while (lines[i]?.trim() === '') i++;
  const sentence = lines[i] ?? '';
  if (!sentence.trim() || /^\s*([-*>#|]|\d+\.)/.test(sentence)) { err('K1', loc(f, i), 'thiếu câu mô tả sau tiêu đề'); continue; }
  i++;
  if (lines[i]?.trim() !== '') { err('K1', loc(f, i), 'câu mô tả phải là một đoạn một dòng'); continue; }
  while (lines[i]?.trim() === '') i++;
  const labels = [];
  while (i < lines.length && /^- \*\*[^*]+\*\*/.test(lines[i])) labels.push(lines[i++]);
  if (labels.length < 3 || labels.length > 6) err('K1', loc(f, i), `phần mở đầu có ${labels.length} nhãn (cần 3–6)`);
  const words = [sentence, ...labels].join(' ').split(/\s+/).filter(Boolean).length;
  if (words > 85) warn('K1', f, `phần mở đầu ${words} từ (ngưỡng ~85)`);
}

// ======================= K2 line endings =======================
for (const f of TEXT) if (raw.get(f).includes('\r')) err('K2', f, 'có CRLF');

// ======================= K3 emoji =======================
const ALLOWED_EMOJI = new Set(['✅', '❌', '⚠']);
for (const f of MD) {
  linesOf(f).forEach((l, i) => {
    // Emoji = default emoji presentation, or any pictograph followed by VS16 (U+FE0F); plain arrows like ↔ pass.
    for (const m of l.matchAll(/\p{Emoji_Presentation}|(\p{Extended_Pictographic})\uFE0F/gu)) {
      const ch = m[1] ?? m[0];
      if (!ALLOWED_EMOJI.has(ch)) err('K3', loc(f, i), `ký hiệu "${ch}" không nằm trong danh sách cho phép`);
    }
  });
}

// ======================= K4 links and anchors =======================
const LINK_RE = /!?\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
function checkLinks(t) {
  // project view for topic t: dest -> kit source
  const proj = new Map();
  for (const f of ALL) { const d = copyDest(f, t); if (d && !proj.get(d)?.startsWith(`topics/${t}/`)) proj.set(d, f); }
  const projDirs = new Set([...proj.keys()].flatMap((d) => { const p = []; let x = path.posix.dirname(d); while (x !== '.') { p.push(x); x = path.posix.dirname(x); } return p; }));
  for (const f of MD) {
    if (/^topics\//.test(f) && !f.startsWith(`topics/${t}/`) && !(TOPIC[t].base && f.startsWith(`topics/${TOPIC[t].base}/`)) && f !== 'topics/README.md') continue;
    const dest = copyDest(f, t);
    // A base-topic file that the copy of t leaves out (its pipeline, setup-env, example, README) is checked in its own
    // topic's view only.
    if (!dest && TOPIC[t].base && f.startsWith(`topics/${TOPIC[t].base}/`)) continue;
    const lines = linesOf(f), mask = fenceMask(lines);
    lines.forEach((l, i) => {
      if (mask[i]) return;
      for (const m of stripInlineCode(l).matchAll(LINK_RE)) {
        const target = m[2];
        if (/^(https?:|mailto:)/.test(target)) continue;
        const [p, frag] = target.split('#');
        let src; // kit source file that the link opens
        if (!p) src = f;
        else if (dest) {
          const d = path.posix.normalize(path.posix.join(path.posix.dirname(dest), p)).replace(/\/$/, '');
          if (proj.has(d)) src = proj.get(d);
          else if (projDirs.has(d)) continue;
          else { err('K4', loc(f, i), `link "${target}" gãy ở bản copy (${dest}, topic ${t})`); continue; }
        } else {
          const k = path.posix.normalize(path.posix.join(path.posix.dirname(f), p)).replace(/\/$/, '');
          if (raw.has(k) || ALL.includes(k)) src = k;
          else if (isDir(k)) continue;
          else { err('K4', loc(f, i), `link "${target}" trỏ tới file không có trong kit`); continue; }
        }
        if (frag && src.endsWith('.md') && !anchors(src).has(decodeURIComponent(frag))) err('K4', loc(f, i), `anchor "#${frag}" không có trong ${src}`);
      }
    });
  }
}
for (const t of TOPICS) checkLinks(t);

// ======================= K5 privacy =======================
const PRIV = [
  [/\b[A-Za-z]:[\\/]+(?:Users|Documents and Settings)[\\/]/i, 'đường dẫn máy Windows'],
  [/(?:^|[\s"'`(=])\/(?:Users|home)\/[A-Za-z0-9._-]+/, 'đường dẫn máy Unix'],
  [/\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})/, 'chuỗi giống khoá'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'khoá riêng'],
  // Test data that looks like a credential (lesson H14): every project copying the starter gets a secret-scanner alert
  // (Gitleaks generic-api-key). Build such values at run time in tests (e.g. 'f'.repeat(16)), never as a literal.
  [/\b(?:token|secret|api[_-]?key|passw(?:or)?d)\b["']?\s*[:=]\s*["'`][A-Za-z0-9+/_.-]{16,}["'`]/i, 'giá trị giống khoá gán cho tên bí mật (dữ liệu test dựng lúc chạy)'],
  [/\b(?:Token|Bearer) [A-Za-z0-9]{16,}\b/, 'header xác thực có giá trị giống khoá (dữ liệu test dựng lúc chạy)'],
  // A JSON Web Token (header.payload.signature, base64url, header and payload starting {"…) with the length of a real one
  // (payload and signature of 20+ characters): a cassette or report of a fuzz run that kept the Authorization header of an
  // error page, or a token pasted into a fixture. Short shaped samples of masking tests (evidence.unit.ts) stay allowed.
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, 'token JWT (báo cáo chưa che, hay token dán vào dữ liệu test)'],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const EMAIL_OK = /(@users\.noreply\.github\.com|@example\.(com|org|net))$/i;
for (const f of TEXT) {
  linesOf(f).forEach((l, i) => {
    for (const [re, what] of PRIV) if (re.test(l)) err('K5', loc(f, i), what);
    for (const m of l.matchAll(EMAIL)) if (!EMAIL_OK.test(m[0])) err('K5', loc(f, i), `email "${m[0]}"`);
  });
}

// ======================= K6 identifiers =======================
const defs = new Map(); // id -> location
const fam = {}; // family -> [numbers]
const famFile = {}; // family -> files that define it (a family lives in one file, doc-standard-core.md section 9)
function define(id, where) {
  if (defs.has(id)) err('K6', where, `mã ${id} trùng với ${defs.get(id)}`);
  else defs.set(id, where);
  const m = id.match(/^(.*)-(\d+)$/);
  (fam[m[1]] ??= []).push(Number(m[2]));
  (famFile[m[1]] ??= new Set()).add(where.replace(/:\d+$/, ''));
}
// Code prefixes: core fixed, topics from the label **Mã topic** of each pipeline. A prefix is owned once: two topics with
// the same prefix, or a topic prefix equal to a core family or a product code, is an error (PM guide v0.2 section 1.8).
const CORE_PREFIXES = ['C', 'LC', 'CK', 'BL', 'AC', 'TC', 'TVP', 'BUG', 'TD', 'MSG', 'IMP', 'RN', 'O', 'Q'];
const prefixOwner = new Map(CORE_PREFIXES.map((p) => [p, 'core']));
for (const t of TOPICS) {
  const { rule, lesson, pipeline } = TOPIC[t];
  if (!rule || !lesson) { err('K6', pipeline, 'thiếu nhãn **Mã topic** dạng `XX-nn` (quy tắc), `LXX-nn` (bài học)'); continue; }
  for (const p of [rule, lesson]) {
    if (prefixOwner.has(p)) err('K6', pipeline, `tiền tố ${p}- trùng với ${prefixOwner.get(p)}`);
    else prefixOwner.set(p, `topic ${t}`);
  }
}
const KIT_PREFIXES = ['C', 'LC', ...TOPICS.flatMap((t) => [TOPIC[t].rule, TOPIC[t].lesson]).filter(Boolean)];
// Expected block prefix by file: rules-core C, lessons-learned-core LC, topic files the declared prefixes.
const blockPrefix = (f, kind) => {
  const m = f.match(/^topics\/([^/]+)\//);
  if (!m) return kind === 'rule' ? 'C' : 'LC';
  return kind === 'rule' ? TOPIC[m[1]]?.rule : TOPIC[m[1]]?.lesson;
};
const ruleFiles = MD.filter((f) => /(^|\/)rules-[^/]+\.md$/.test(f));
const lessonFiles = MD.filter((f) => /(^|\/)lessons-learned-[^/]+\.md$/.test(f));
function blocks(f, kind) {
  const lines = linesOf(f), mask = fenceMask(lines);
  lines.forEach((l, i) => {
    const m = !mask[i] && l.match(/^### ([A-Z]+-\d{2})\. /);
    if (!m) return;
    define(m[1], loc(f, i));
    const want = blockPrefix(f, kind);
    if (want && !m[1].startsWith(`${want}-`)) err('K6', loc(f, i), `khối ${m[1]} không mang tiền tố ${want}- đã khai ở nhãn **Mã topic**`);
    let j = i + 1;
    while (j < lines.length && !/^#{2,3} /.test(lines[j])) j++;
    const body = lines.slice(i + 1, j).join('\n');
    const need = kind === 'rule' ? ['Quy tắc', 'Hiệu lực', 'Nguồn'] : ['Quy tắc liên quan', 'Nguồn'];
    for (const n of need) if (!body.includes(`**${n}**`)) err('K6', loc(f, i), `khối ${m[1]} thiếu nhãn **${n}**`);
  });
}
ruleFiles.forEach((f) => blocks(f, 'rule'));
lessonFiles.forEach((f) => blocks(f, 'lesson'));
for (const f of MD.filter((x) => !x.startsWith('reviews/'))) { // reviews/ archive proposed codes; they define nothing
  linesOf(f).forEach((l, i) => {
    let m;
    if ((m = l.match(/^\| (CK-[A-Z]+-\d{2}|BL-\d{2}) \|/))) define(m[1], loc(f, i));
    for (const x of l.matchAll(/^\s*- \[ \] \*\*(CK-[A-Z]+-\d{2})\*\*/g)) define(x[1], loc(f, i));
  });
}
for (const [k, files] of Object.entries(famFile)) if (k.startsWith('CK-') && files.size > 1) err('K6', k, `họ ${k} định nghĩa ở nhiều file: ${[...files].join(', ')}`);
for (const [k, nums] of Object.entries(fam)) {
  const max = Math.max(...nums);
  for (let n = 1; n <= max; n++) if (!nums.includes(n)) warn('K6', k, `thiếu số ${k}-${String(n).padStart(2, '0')} (số nhảy)`);
}
const REF_RE = new RegExp(`(?<![\\w-])((?:${[...new Set(KIT_PREFIXES)].join('|')})-\\d{2}|CK-[A-Z]+-\\d{2})(?!\\d)`, 'g');
// reviews/ are dated records kept as written (archived guides cite codes and names of the gathered version): skipped by
// the reference checks K6, K8, K10, K18, K19.
const LIVE_MD = MD.filter((f) => !f.startsWith('reviews/'));
for (const f of LIVE_MD) {
  linesOf(f).forEach((l, i) => {
    for (const m of l.matchAll(REF_RE)) if (!defs.has(m[1])) err('K6', loc(f, i), `mã ${m[1]} được trỏ tới nhưng không có khối định nghĩa`);
  });
}

// ---------- counts (used by K8 and --stats) ----------
const conflictRows = (() => {
  const s = section('core/sources-core.md', '## 3.');
  if (!s) return 0;
  return tables('core/sources-core.md').filter((t) => t.start > s.from && t.start < s.to).reduce((a, t) => a + t.rows.length, 0);
})();
const mermaidBlocks = [];
for (const f of MD) {
  const lines = linesOf(f);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)(`{3,})mermaid\s*$/);
    if (!m) continue;
    let j = i + 1;
    while (j < lines.length && !new RegExp(`^\\s*${m[2]}\\s*$`).test(lines[j])) j++;
    mermaidBlocks.push({ f, i, code: lines.slice(i + 1, j).map((x) => x.slice(m[1].length)).join('\n') });
    i = j;
  }
}
const ckFamilies = Object.fromEntries(Object.entries(fam).filter(([k]) => k.startsWith('CK-')).map(([k, v]) => [k, v.length]));
const stats = {
  'Quy tắc core': fam.C?.length ?? 0,
  'Bài học core': fam.LC?.length ?? 0,
  // One group of rows per topic (PM guide v0.2 section 1.8): rules, lessons, agents copied (Agent tham gia), checklist
  // families of checklist-<topic>.md, diagrams in topics/<topic>/.
  ...Object.fromEntries(TOPICS.flatMap((t) => [
    [`Quy tắc topic ${t}`, fam[TOPIC[t].rule]?.length ?? 0],
    [`Bài học topic ${t}`, fam[TOPIC[t].lesson]?.length ?? 0],
    [`Agent theo topic ${t}`, TOPIC[t].agents.length],
    [`Họ checklist theo topic ${t}`, Object.keys(famFile).filter((k) => famFile[k].has(`topics/${t}/checklist-${t}.md`)).length],
    [`Sơ đồ theo topic ${t}`, mermaidBlocks.filter((x) => x.f.startsWith(`topics/${t}/`)).length],
  ])),
  'Mục checklist mở và đóng đồ án': (ckFamilies['CK-KICKOFF'] ?? 0) + (ckFamilies['CK-CLOSE'] ?? 0),
  'Mục checklist của qa-reviewer': Object.entries(ckFamilies).filter(([k]) => !['CK-KICKOFF', 'CK-CLOSE'].includes(k)).reduce((a, [, v]) => a + v, 0),
  'Họ mã checklist của qa-reviewer': Object.keys(ckFamilies).filter((k) => !['CK-KICKOFF', 'CK-CLOSE'].includes(k)).length,
  'Dòng sổ xung đột': conflictRows,
  Agent: AGENTS.length,
  'Lệnh điều phối': ALL.filter((f) => /^commands\/[^/]+\.md$/.test(f) && !f.endsWith('README.md')).length,
  'Sơ đồ Mermaid': mermaidBlocks.filter((x) => !x.f.startsWith('reviews/')).length, // archived diagrams are not kit diagrams
  'File trong kit': ALL.length,
};

// ======================= K7 old source-frame headings =======================
for (const f of MD) {
  const lines = linesOf(f), mask = fenceMask(lines);
  lines.forEach((l, i) => {
    if (!mask[i] && /^#{1,6} .*(Nguồn [A-Z]\d|Nguồn bổ sung|nguyên văn từ)/i.test(l)) err('K7', loc(f, i), 'tiêu đề khung cũ theo nguồn');
  });
}

// ======================= K8 numbers written in files =======================
for (const f of LIVE_MD) {
  linesOf(f).forEach((l, i) => {
    if (!/^- \*\*/.test(l)) return;
    // "`X-01` → `X-nn`" or "`X-01` → `nn`"
    for (const m of l.matchAll(/`((?:CK-)?[A-Z]+)-01` → `(?:\1-)?(\d{2})`/g)) {
      const n = fam[m[1]]?.length ?? 0, max = Math.max(0, ...(fam[m[1]] ?? [0]));
      if (Number(m[2]) !== max || n !== max) err('K8', loc(f, i), `ghi ${m[1]}-01 → ${m[2]}, đếm được ${n} mã (lớn nhất ${max})`);
    }
    let m;
    if ((m = l.match(/^- \*\*Số mục\*\*: (\d+) \(`([A-Z]+)-01`/)) && (fam[m[2]]?.length ?? 0) !== Number(m[1])) err('K8', loc(f, i), `ghi ${m[1]} mục, đếm được ${fam[m[2]]?.length ?? 0}`);
    if ((m = l.match(/^- \*\*Sổ xung đột\*\*: (\d+) dòng/)) && Number(m[1]) !== conflictRows) err('K8', loc(f, i), `ghi ${m[1]} dòng sổ xung đột, đếm được ${conflictRows}`);
    if ((m = l.match(/^- \*\*Agent\*\*: (\d+)/)) && Number(m[1]) !== AGENTS.length) err('K8', loc(f, i), `ghi ${m[1]} agent, đếm được ${AGENTS.length}`);
  });
}
if (raw.has('CHANGELOG.md')) {
  const t = tables('CHANGELOG.md').find((x) => x.header[0] === 'Mục' && x.header[1] === 'Số');
  if (!t) err('K8', 'CHANGELOG.md', 'thiếu bảng số liệu (cột "Mục", "Số")');
  else {
    for (const r of t.rows) {
      const key = r.cells[0];
      if (key.startsWith('Mục checklist họ ')) {
        const famKey = key.replace('Mục checklist họ ', '').replace(/`/g, '');
        if ((ckFamilies[famKey] ?? -1) !== Number(r.cells[1])) err('K8', loc('CHANGELOG.md', r.i), `${famKey}: ghi ${r.cells[1]}, đếm được ${ckFamilies[famKey] ?? 0}`);
      } else if (key in stats) {
        if (stats[key] !== Number(r.cells[1])) err('K8', loc('CHANGELOG.md', r.i), `${key}: ghi ${r.cells[1]}, đếm được ${stats[key]}`);
      } else warn('K8', loc('CHANGELOG.md', r.i), `dòng "${key}" không có số đếm để đối chiếu`);
    }
  }
}

// Topic tool layer (CK-KICKOFF-21): table "Agent | Công cụ MCP" of mcp-<topic>.md section 3, or tooling-<topic>.md section 7;
// short names get the prefix written in that section (`mcp__<server>__`). Same parsing as tools/kickoff-copy.mjs.
function toolLayer(t) {
  for (const [f, h] of [[`topics/${t}/mcp-${t}.md`, '## 3.'], [`topics/${t}/tooling-${t}.md`, '## 7.']]) {
    if (!raw.has(f)) continue;
    const s = section(f, h);
    const tb = s && tables(f).find((x) => x.start > s.from && x.start < s.to && x.header[0] === 'Agent');
    if (!tb) continue;
    const prefix = (s.text.match(/`(mcp__[A-Za-z0-9_-]+?__)`/) ?? [])[1] ?? '';
    const tools = {};
    for (const r of tb.rows) tools[r.cells[0]] = r.cells[1] === 'Không có' ? [] : [...r.cells[1].matchAll(/`([^`]+)`/g)].map((x) => (x[1].startsWith('mcp__') ? x[1] : prefix + x[1]));
    return { file: f, prefix, tools };
  }
  return { file: null, prefix: '', tools: {} };
}

// ======================= K9 agents =======================
function frontmatter(f) {
  const lines = linesOf(f);
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  const fm = {};
  for (const l of lines.slice(1, end)) { const m = l.match(/^(\w+):\s*(.*)$/); if (m) fm[m[1]] = m[2].trim(); }
  return fm;
}
const agentTools = {};
for (const f of AGENT_FILES) {
  const fm = frontmatter(f), name = path.posix.basename(f, '.md');
  if (!fm) { err('K9', f, 'thiếu frontmatter'); continue; }
  if (fm.name !== name) err('K9', f, `name "${fm.name}" khác tên file`);
  if (!fm.description) err('K9', f, 'thiếu description');
  if (!fm.tools) err('K9', f, 'thiếu tools');
  agentTools[name] = (fm.tools ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  if (SHARED_AGENTS.includes(name) && agentTools[name].some((x) => x.startsWith('mcp__'))) err('K9', f, 'agent chung không được có công cụ mcp__ ở kit (ghép lúc copy, CK-KICKOFF-21)');
}
for (const t of TOPICS) {
  const pf = TOPIC[t].pipeline;
  if (!raw.has(pf)) { err('K9', `topics/${t}`, 'thiếu file pipeline'); continue; }
  const names = TOPIC[t].agents;
  if (!names.length) err('K9', pf, 'thiếu nhãn "Agent tham gia"');
  for (const n of names) if (!AGENTS.includes(n)) err('K9', pf, `agent "${n}" không có file trong agents/`);
  // Tool table: mcp-<topic>.md section 3 when the file exists, else tooling-<topic>.md section 7 when it has one.
  const mf = `topics/${t}/mcp-${t}.md`;
  const [lf, lh] = raw.has(mf) ? [mf, '## 3.'] : [TOPIC[t].tooling, '## 7.'];
  if (!raw.has(lf)) continue;
  const s = section(lf, lh);
  const tb = s && tables(lf).find((x) => x.start > s.from && x.start < s.to && (lf === mf || x.header[0] === 'Agent'));
  if (!tb) { if (lf === mf) err('K9', mf, 'thiếu bảng công cụ ở mục 3'); continue; }
  const seen = new Set();
  for (const r of tb.rows) {
    const a = r.cells[0];
    seen.add(a);
    const table = r.cells[1] === 'Không có' ? [] : [...r.cells[1].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
    const real = (agentTools[a] ?? []).filter((x) => x.startsWith('mcp__')).map((x) => x.replace(/^mcp__[^_]+(?:-[^_]+)*__/, ''));
    if (!agentTools[a]) { err('K9', loc(lf, r.i), `agent "${a}" không có trong agents/`); continue; }
    if (SHARED_AGENTS.includes(a)) continue; // the row is the tool layer merged at copy (checked on a real copy by K21)
    const miss = real.filter((x) => !table.includes(x)), extra = table.filter((x) => !real.includes(x));
    if (miss.length || extra.length) err('K9', loc(lf, r.i), `${a}: bảng lệch dòng tools: (thiếu ${miss.join(', ') || '–'}; thừa ${extra.join(', ') || '–'})`);
  }
  for (const n of names) if (!seen.has(n)) err('K9', lf, `bảng ${lh.slice(3)} thiếu agent ${n}`);
}
// Machine-readable frames (tooling-<topic>.md section 5): the first line of each code block there with a comma is a frame
// header (CSV and the like). Shared agents never copy one (they point to the tooling); another agent that writes a line
// starting with the same first field must match it word for word (review QA v0.1: a renamed column made the RTM read
// empty values without any warning).
for (const t of TOPICS) {
  const tf = TOPIC[t].tooling;
  const s5 = raw.has(tf) && section(tf, '## 5.');
  if (!s5) continue;
  const lines = linesOf(tf), heads = {};
  for (let i = s5.from; i < s5.to; i++) if (/^\s*(`{3,}|~{3,})\s*\w*\s*$/.test(lines[i]) && lines[i + 1]?.includes(',') && fenceMask(lines)[i + 1]) {
    heads[lines[i + 1].trim().split(',')[0]] = lines[i + 1].trim();
    i = lines.findIndex((x, j) => j > i && /^\s*(`{3,}|~{3,})\s*$/.test(x));
    if (i < 0) break;
  }
  for (const f of AGENT_FILES) linesOf(f).forEach((l, i) => {
    const k = l.trim().split(',')[0];
    if (!l.includes(',') || !heads[k]) return;
    const a = path.posix.basename(f, '.md');
    if (SHARED_AGENTS.includes(a)) err('K9', loc(f, i), `agent chung không chép dòng tiêu đề khuôn; trỏ ${tf} mục 5`);
    else if (l.trim() !== heads[k]) err('K9', loc(f, i), `dòng tiêu đề khuôn khác ${tf} mục 5`);
  });
}

// ======================= K10 tables =======================
// Long verbatim cells kept on purpose (source P wording, hand-off of cluster 2): file + row prefix.
const LONG_CELL_OK = [
  ['topics/web-api-playwright/lessons-learned-web-api-playwright.md', '| LPW-13 '],
  ['topics/web-api-playwright/mcp-web-api-playwright.md', '| script-gen-playwright '],
  ['agents/healer-playwright.md', '| `TimeoutError` ở `check()`'], // verbatim row of the P healer error table (review PM v0.1)
];
for (const f of MD.filter((x) => !x.startsWith('reviews/'))) { // reviews/ are dated records, kept as written
  const lines = linesOf(f);
  for (const t of tables(f)) {
    for (const r of t.rows) {
      if (r.cells.length !== t.header.length) warn('K10', loc(f, r.i), `dòng bảng có ${r.cells.length} ô, tiêu đề có ${t.header.length}`);
      const long = r.cells.map((c) => c.length).filter((n) => n > 300);
      if (long.length && !LONG_CELL_OK.some(([lf, p]) => lf === f && lines[r.i].startsWith(p))) warn('K10', loc(f, r.i), `ô dài ${Math.max(...long)} ký tự`);
    }
  }
}

// ======================= K11 agent length =======================
// BODY against BODY (PM review v0.1 finding 23). Kit body: from "## Vai trò" (command: the first "## " heading) to before
// "## Nguồn". P body: from the first "## " heading to the end of the P file at commit 867d71c (no frontmatter, no opening).
// The mandatory head (frontmatter, opening, "## Phạm vi sử dụng") is checked apart: about 30 lines at most.
// Body lines of the source an agent was taken from: P (sample project, 867d71c); B (chatbot project, bbdc77a) gets its
// rows when an agent is taken from it (PM guide v0.2 section 1.8, 3.6). An agent without a source row: NO_P_MAX below.
const B_LINES = {};
const P_LINES = { ...B_LINES, 'healer-playwright': 50, 'test-impl': 70, 'test-design': 112, 'bug-reporter': 111, 'script-gen-playwright': 124, 'executor-playwright': 140, 'qa-reviewer': 229, 'qa-orchestrator': 184 };
// Approved ceilings (kit v0.1.0 review; reason in reviews/response-kit-v0.1.md): above +20% is accepted up to this many
// body lines; any further growth warns again.
const APPROVED = { 'executor-playwright': 191, 'qa-orchestrator': 230, 'healer-playwright': 63, 'qa-reviewer': 289 };
// Agents and commands without a P source (new in v0.2: intake, project-manager, per-topic commands): absolute ceiling
// (guide PM v0.2 section 1.8, 3.8; pipeline-principles-core.md section 12.7).
const NO_P_MAX = 150;
const P_OF = (f) => (f === 'commands/qa-orchestrator-web-api-playwright.md' ? 'qa-orchestrator' : path.posix.basename(f, '.md'));
for (const f of [...AGENT_FILES, ...ORCH_FILES]) {
  const n = P_OF(f);
  if (!raw.has(f)) continue;
  if (!P_LINES[n]) {
    const lines = linesOf(f);
    const start = f.startsWith('agents/') ? lines.findIndex((l) => l.startsWith('## Vai trò')) : lines.findIndex((l) => /^## /.test(l));
    let end = lines.findIndex((l) => /^## Nguồn\b/.test(l));
    if (end < 0) end = lines.length;
    if (start < 0) { warn('K11', f, 'không thấy mục bắt đầu thân bài (`## Vai trò`)'); continue; }
    if (end - start > NO_P_MAX) warn('K11', f, `thân bài ${end - start} dòng, trần ${NO_P_MAX} cho file không có bản P`);
    else info('K11', `${f}: thân bài ${end - start} dòng (không có bản P, trần ${NO_P_MAX})`);
    if (start > 32) warn('K11', f, `khối đầu ${start} dòng (ngưỡng ~30)`);
    continue;
  }
  const lines = linesOf(f);
  const start = f.startsWith('agents/') ? lines.findIndex((l) => l.startsWith('## Vai trò')) : lines.findIndex((l) => /^## /.test(l));
  let end = lines.findIndex((l) => /^## Nguồn\b/.test(l));
  if (end < 0) end = lines.length;
  if (start < 0) { warn('K11', f, 'không thấy mục bắt đầu thân bài (`## Vai trò`)'); continue; }
  const body = end - start;
  const pct = Math.round((body / P_LINES[n] - 1) * 100);
  if (pct > 20 && !(APPROVED[n] && body <= APPROVED[n])) warn('K11', f, `thân bài ${body} dòng, thân bài P ${P_LINES[n]} (+${pct}%)${APPROVED[n] ? `, vượt trần đã duyệt ${APPROVED[n]}` : ''}`);
  else if (pct > 20) info('K11', `${f}: thân bài ${body} dòng (+${pct}% so với P), trong trần đã duyệt ${APPROVED[n]}`);
  if (start > 32) warn('K11', f, `khối đầu ${start} dòng (ngưỡng ~30)`);
}

// ======================= K12 source coverage =======================
{
  const f = 'core/sources-core.md';
  const s = raw.has(f) && section(f, '## 2.');
  if (!s) err('K12', f, 'thiếu mục 2');
  else {
    for (let n = 1; n <= 31; n++) if (!new RegExp(`\\| R${n} \\|`).test(s.text)) err('K12', f, `R${n} không có trong bảng mục 2.1`);
    for (let n = 1; n <= 24; n++) if (!new RegExp(`#${n}(?!\\d)`).test(s.text)) err('K12', f, `ai-log #${n} không có trong mục 2`);
    for (let n = 1; n <= 21; n++) if (!new RegExp(`\\bL${n}(?!\\d)`).test(s.text)) err('K12', f, `L${n} không có trong mục 2`);
    if (!/12 lời dặn/.test(s.text)) err('K12', f, 'mục 2.2 không nói tới đủ 12 lời dặn');
  }
}

// ======================= K13 verbatim of source P (optional) =======================
if (SOURCE_P) {
  // Before comparing: drop a leading "- **Label**:" of a block line and CK codes, map the new agent names to the old ones
  // (owner decision 7), so verbatim lines that only gained a label or a code are not reported (review PM v0.1).
  // A checklist box "[ ]" is dropped on BOTH sides first (PM review r2, SP-16).
  const pre = (s) => s.replace(/^(\s*[-*]\s+)\[ \]\s+/, '$1').replace(/^\s*[-*]\s+\*\*[^*]+\*\*:?\s*/, '- ').replace(/\*\*CK-[A-Z]+-\d{2}\*\*\s*/g, '').replace(/\b(script-gen|executor|healer)-playwright\b/g, '$1');
  const norm = (s) => pre(s).replace(/\*\*|`|\[|\]\([^)]*\)/g, '').replace(/[|\s·:;,.()"“”]+/g, ' ').trim().toLowerCase();
  const corpus = MD.map((f) => linesOf(f).map(norm).join('\n')).join('\n');
  const files = ['CLAUDE.md', 'docs/ai-agent-workflow.md', 'docs/ai-log.md', '.claude/commands/qa-orchestrator.md']
    .concat(fs.existsSync(path.join(SOURCE_P, '.claude/agents')) ? fs.readdirSync(path.join(SOURCE_P, '.claude/agents')).map((x) => `.claude/agents/${x}`) : []);
  for (const pf of files) {
    const p = path.join(SOURCE_P, pf);
    if (!fs.existsSync(p)) { warn('K13', pf, 'không đọc được ở nguồn P'); continue; }
    const src = fs.readFileSync(p, 'utf8').replace(/\r/g, '').split('\n');
    const items = src.map((l, i) => ({ i, t: norm(l), ok: /^\s*(- |\d+\. |\|)/.test(l) && !/^\s*\|[\s:|-]+\|\s*$/.test(l) })).filter((x) => x.ok && x.t.length > 25);
    const missing = items.filter((x) => !corpus.includes(x.t));
    if (missing.length) warn('K13', `P ${pf}`, `${missing.length}/${items.length} dòng không thấy nguyên văn (soát tay; đường dẫn đã đổi cũng tính)`);
    if (VERBOSE) for (const m of missing.slice(0, 40)) info('K13', `  P ${pf}:${m.i + 1}: ${src[m.i].trim().slice(0, 120)}`);
  }
} else info('K13', 'bỏ qua: cần --source-p=<thư mục repo P>');

// ======================= K14 Mermaid =======================
const CLASSDEF = [
  'classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b',
  'classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b',
  'classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b',
  'classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b',
];
for (const b of mermaidBlocks) {
  const first = b.code.trim().split('\n')[0].trim();
  const type = first.split(/\s+/)[0];
  // classDiagram: class diagrams of code (doc-standard-core.md section 11, review PM v0.1)
  if (!['flowchart', 'sequenceDiagram', 'stateDiagram-v2', 'classDiagram'].includes(type)) warn('K14', loc(b.f, b.i), `loại sơ đồ "${type}" ngoài danh sách của chuẩn sơ đồ`);
  if (type === 'flowchart') {
    for (const c of CLASSDEF) if (!b.code.includes(c)) warn('K14', loc(b.f, b.i), `thiếu "${c.split(' ').slice(0, 2).join(' ')}" đúng màu chuẩn`);
    const ids = new Set([...b.code.matchAll(/^\s*([A-Z][A-Z0-9]{0,5})\s*(?:\[|\(|\{)/gm)].map((m) => m[1]));
    if (ids.size > 24) warn('K14', loc(b.f, b.i), `${ids.size} nút (ngưỡng ~20)`);
  }
  if (/\p{Extended_Pictographic}/u.test(b.code)) warn('K14', loc(b.f, b.i), 'có emoji trong sơ đồ');
}
async function parseMermaid() {
  if (!MERMAID_DIR || !fs.existsSync(path.join(MERMAID_DIR, 'mermaid'))) {
    err('K14', 'mermaid', 'cần thư mục node_modules có mermaid và jsdom (--mermaid=<dir> hoặc KIT_MERMAID_MODULES)');
    return;
  }
  const { JSDOM } = await import(pathToFileURL(path.join(MERMAID_DIR, 'jsdom/lib/api.js')).href);
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  const mermaid = (await import(pathToFileURL(path.join(MERMAID_DIR, 'mermaid/dist/mermaid.core.mjs')).href)).default;
  mermaid.initialize({ startOnLoad: false });
  let ok = 0;
  for (const b of mermaidBlocks) {
    try { await mermaid.parse(b.code); ok++; } catch (e) { err('K14', loc(b.f, b.i), `Mermaid không phân tích được: ${String(e.message).split('\n')[0]}`); }
  }
  info('K14', `phân tích Mermaid: ${ok}/${mermaidBlocks.length} sơ đồ hợp lệ`);
}
if (WANT_MERMAID) await parseMermaid();
else info('K14', 'chỉ kiểm classDef và loại sơ đồ; thêm --mermaid=<node_modules> để phân tích cú pháp');

// ======================= K15 finding levels =======================
{
  const qr = 'agents/qa-reviewer.md', ppc = 'core/pipeline-principles-core.md';
  if (raw.has(qr)) {
    const lv = linesOf(qr).findIndex((l) => l.startsWith('Mức: '));
    if (lv < 0) err('K15', qr, 'mẫu báo cáo mục 7 thiếu dòng "Mức:"');
    else for (const w of ['Nghiêm trọng', 'Lớn', 'Nhỏ', 'Nghi ngờ']) if (!linesOf(qr)[lv].includes(`**${w}**`)) err('K15', loc(qr, lv), `dòng "Mức" thiếu ${w}`);
  }
  for (const f of [qr, ...ORCH_FILES].filter((x) => raw.has(x))) {
    linesOf(f).forEach((l, i) => {
      if (/\b(Major|Minor)\b/.test(l)) err('K15', loc(f, i), 'Major / Minor dùng làm nhãn mức phát hiện');
      if (/\bCritical\b/.test(l) && !/Critical \/ High/.test(l)) err('K15', loc(f, i), 'Critical dùng ngoài thang severity của bug');
    });
  }
  // Review step names used by orchestrator and pipeline (hand-off of cluster 3): healer, final, completion.
  if (raw.has(qr)) {
    const steps = linesOf(qr).find((l) => /review-<bước>\.md/.test(l) && /bước: (`intake`, )?`test-design`/.test(l));
    if (!steps) err('K15', qr, 'mẫu báo cáo mục 7 thiếu danh sách tên bước review');
    else {
      // Steps every topic has, plus a step per agent kind that some topic lists in **Agent tham gia** (healer-<tool> → healer).
      const need = ['intake', 'final', 'completion', ...(TOPICS.some((t) => TOPIC[t].agents.some((a) => a.startsWith('healer'))) ? ['healer'] : [])];
      for (const st of need) if (!steps.includes(`\`${st}\``)) err('K15', qr, `danh sách bước review thiếu \`${st}\``);
    }
  }
  // The rule lives once in the core (per-topic commands cite section 4.2, decision 24).
  for (const f of [ppc].filter((x) => raw.has(x))) {
    const l = linesOf(f).find((x) => /Lượt 2 chỉ chạy khi/.test(x));
    if (!l) err('K15', f, 'thiếu câu luật lượt 2');
    else if (!(l.includes('Nghiêm trọng') && l.includes('Lớn'))) err('K15', f, 'câu luật lượt 2 thiếu "Nghiêm trọng" hoặc "Lớn"');
  }
}

// ======================= K16 folder READMEs =======================
const README_DIRS = ['agents', 'commands', 'core', 'topics', 'tools', 'reviews', ...TOPICS.flatMap((t) => [`topics/${t}`, `topics/${t}/starter`])];
const globRe = (p) => new RegExp('^' + p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/<[^>]+>/g, '[^/]+').replace(/\*/g, '[^/]*') + '$');
for (const d of README_DIRS) {
  const rf = `${d}/README.md`;
  if (!raw.has(rf)) { err('K16', d, 'thiếu README.md'); continue; }
  const recursive = d.endsWith('/starter');
  const real = ALL.filter((f) => f.startsWith(d + '/') && f !== rf).map((f) => f.slice(d.length + 1))
    .map((r) => (recursive || !r.includes('/') ? r : r.split('/')[0] + '/'));
  const realSet = [...new Set(real)];
  const t = tables(rf).find((x) => x.header[0] === 'File');
  if (!t) { err('K16', rf, 'thiếu bảng file (cột đầu "File")'); continue; }
  const listed = t.rows.map((r) => (r.cells[0].match(/`([^`]+)`/) ?? [])[1]).filter(Boolean);
  for (const x of listed) {
    if (/[<*]/.test(x)) continue;
    if (!realSet.includes(x)) err('K16', rf, `bảng ghi "${x}" nhưng thư mục không có`);
  }
  for (const r of realSet) if (!listed.some((x) => x === r || (/[<*]/.test(x) && globRe(x).test(r)))) err('K16', rf, `"${r}" có trong thư mục nhưng bảng file không ghi`);
}

for (const t of TOPICS) if (!raw.has(`topics/${t}/checklist-${t}.md`)) err('K16', `topics/${t}`, `thiếu checklist-${t}.md (họ checklist riêng của topic)`);

// ======================= K17 copy destinations =======================
for (const t of TOPICS) {
  const seen = new Map();
  for (const f of ALL) {
    const d = copyDest(f, t);
    if (!d) continue;
    const base = TOPIC[t].base, prev = seen.get(d);
    // Base starter then topic starter on the same name: allowed when tooling-<topic>.md section 6 names the file.
    const over = base && prev && [f, prev].some((x) => x.startsWith(`topics/${base}/starter/`)) && [f, prev].some((x) => x.startsWith(`topics/${t}/starter/`));
    if (over) { if (!((raw.has(TOPIC[t].tooling) && section(TOPIC[t].tooling, '## 6.')?.text) || '').includes(`\`${d}\``)) err('K17', f, `${d} chép đè code mẫu của topic nền nhưng ${TOPIC[t].tooling} mục 6 không ghi`); }
    else if (prev) err('K17', f, `đích ${d} trùng với ${prev} (topic ${t})`);
    if (!prev || f.startsWith(`topics/${t}/`)) seen.set(d, f);
    if (/^\.claude\/.*README\.md$/i.test(d)) err('K17', f, `README không được đặt trong ${d}`);
  }
  if (!seen.has('.claude/commands/qa-orchestrator.md')) err('K17', `commands/qa-orchestrator-${t}.md`, `topic ${t} thiếu lệnh điều phối (đổi tên thành .claude/commands/qa-orchestrator.md lúc copy)`);
  // Every project reads every applicable lesson and rule (owner decision 34): the copy of topic t holds the core and topic
  // rules / lessons files, and those of its base topic when it has one.
  for (const x of ['core', TOPIC[t].base, t].filter(Boolean)) {
    for (const kind of ['rules', 'lessons-learned']) {
      const d = `docs/qa-kit/${kind}-${x}.md`;
      if (!seen.has(d)) err('K17', `topic ${t}`, `bản copy thiếu ${d} (quyết định chủ kit 34: đồ án đọc mọi quy tắc, bài học áp dụng${x === TOPIC[t].base ? '; topic nền' : ''})`);
    }
  }
  info('K17', `topic ${t}${TOPIC[t].base ? ` (topic nền ${TOPIC[t].base})` : ''}: ${seen.size} file sang đồ án`);
}
// Read order of the project CLAUDE.md frame (kickoff-checklist-core.md section 4) names every rules / lessons file a copy
// holds, the base topic included (owner decision 34).
{
  const kf = 'core/kickoff-checklist-core.md';
  const text = raw.has(kf) ? raw.get(kf).replace(/\r/g, '') : '';
  const frame = text.slice(text.indexOf('## 4.')); // section 4 holds the frame; its "## Đọc trước" sits inside the fence
  const order = (frame.split(/^## Đọc trước$/m)[1] ?? '').split(/^## /m)[0];
  for (const n of ['rules-core.md', 'rules-<topic nền>.md', 'rules-<topic>.md', 'lessons-learned-core.md', 'lessons-learned-<topic nền>.md', 'lessons-learned-<topic>.md'])
    if (!order.includes(`docs/qa-kit/${n}`)) err('K17', kf, `khung CLAUDE.md của đồ án, mục "Đọc trước" thiếu docs/qa-kit/${n} (quyết định chủ kit 34)`);
}
// State template of the orchestrator (pipeline-principles-core.md section 7 and each topic command): the kit version is the
// placeholder <vX.Y.Z> that kickoff-copy.mjs fills, never a fixed number (lesson W2).
for (const f of ['core/pipeline-principles-core.md', ...TOPICS.map((t) => `commands/qa-orchestrator-${t}.md`)].filter((x) => raw.has(x))) {
  linesOf(f).forEach((l, i) => {
    const m = l.match(/"kit_version":\s*"([^"]*)"/);
    if (m && m[1] !== '<vX.Y.Z>') err('K17', loc(f, i), `khuôn trạng thái ghi cứng kit_version "${m[1]}": dùng "<vX.Y.Z>", kickoff-copy.mjs điền lúc copy`);
  });
}
// One copy table: AGENTS.md copies the table of kickoff-checklist-core.md section 2 word for word (review PM v0.1).
{
  const copyTable = (f) => raw.has(f) && tables(f).find((x) => x.header[0] === 'Từ kit' && x.header[1] === 'Tới đồ án');
  const a = copyTable('AGENTS.md'), k = copyTable('core/kickoff-checklist-core.md');
  if (!a || !k) err('K17', 'AGENTS.md', 'thiếu bảng copy ("Từ kit" | "Tới đồ án") ở AGENTS.md hoặc kickoff-checklist-core.md');
  else {
    const rows = (t, f) => t.rows.map((r) => linesOf(f)[r.i].trim());
    const ra = rows(a, 'AGENTS.md'), rk = rows(k, 'core/kickoff-checklist-core.md');
    for (let i = 0; i < Math.max(ra.length, rk.length); i++) if (ra[i] !== rk[i]) err('K17', loc('AGENTS.md', a.rows[i]?.i ?? a.start), `bảng copy khác kickoff-checklist-core.md mục 2 ở dòng ${i + 1} của bảng`);
  }
}

// ======================= K18 old names =======================
{
  const OLD_TOPIC = ['e2e', 'api', 'playwright'].join('-');
  let inSources = 0;
  for (const f of TEXT) {
    if (f === 'tools/check-kit.mjs' || f.startsWith('reviews/')) continue;
    linesOf(f).forEach((l, i) => {
      if (!l.includes(OLD_TOPIC)) return;
      if (f === 'core/sources-core.md') inSources++;
      else err('K18', loc(f, i), `còn tên topic cũ ${OLD_TOPIC}`);
    });
  }
  if (inSources > 2) err('K18', 'core/sources-core.md', `tên topic cũ xuất hiện ${inSources} lần (chỉ cho 2 chỗ lịch sử)`);
  // Old bare agent names used as agent references (history, sources and lessons are exempt).
  // Old bare names by source (PM guide v0.2 section 1.8, 3.6): P script-gen, executor, healer; B script-gen, executor,
  // red-teamer. New names carry the tool suffix (owner decisions 7, 21).
  const OLD_NAMES = { P: ['script-gen', 'executor', 'healer'], B: ['script-gen', 'executor', 'red-teamer'] };
  const OLD = `(${[...new Set(Object.values(OLD_NAMES).flat())].join('|')})`;
  const pats = [new RegExp(`agents/${OLD}\\.md`), new RegExp(`\\bagent \`?${OLD}\\b(?!-)`, 'i'), new RegExp(`\\b${OLD} agent\\b`, 'i')];
  for (const f of TEXT) {
    // BACKLOG.md names proposed agents (BL-27 `red-teamer` for security), not old ones.
    if (f === 'tools/check-kit.mjs' || f === 'BACKLOG.md' || f === 'core/sources-core.md' || /lessons-learned-/.test(f) || f.startsWith('reviews/')) continue;
    const lines = linesOf(f);
    let inNguon = false;
    lines.forEach((l, i) => {
      if (/^## /.test(l)) inNguon = /^## Nguồn\b/.test(l);
      if (inNguon || /^- \*\*Nguồn\*\*/.test(l) || /đồ án mẫu gọi|bản [PB]\b|nguồn [PLB]\b|\b[PLB] `/.test(l)) return;
      if (pats.some((p) => p.test(l))) err('K18', loc(f, i), 'tên agent cũ của nguồn P hay B (không có hậu tố công cụ)');
    });
  }
}

// ======================= K19 decisions and review codes =======================
// Every "quyết định chủ kit n" and every review / proposal code cited in the kit must be defined in
// core/sources-core.md section 6 (decisions) or section 7 (codes). reviews/ hold their own codes and are skipped.
{
  const sf = 'core/sources-core.md';
  const s6 = raw.has(sf) && section(sf, '## 6.'), s7 = raw.has(sf) && section(sf, '## 7.');
  const decisions = new Set(), codes = new Set();
  if (!s6) err('K19', sf, 'thiếu mục 6 (quyết định chủ kit)');
  else for (const t of tables(sf).filter((x) => x.start > s6.from && x.start < s6.to)) for (const r of t.rows) if (/^\d+$/.test(r.cells[0])) decisions.add(Number(r.cells[0]));
  if (!s7) err('K19', sf, 'thiếu mục 7 (mã soát và đề xuất)');
  else for (const t of tables(sf).filter((x) => x.start > s7.from && x.start < s7.to)) for (const r of t.rows) {
    const c = r.cells[0].replace(/`/g, '');
    const range = c.match(/^([A-Z]+)-(\d+) → \1-(\d+)$/);
    if (range) for (let n = Number(range[2]); n <= Number(range[3]); n++) codes.add(`${range[1]}-${n}`);
    else codes.add(c);
  }
  const CODE_RE = /(?<![\w-])(F-\d{2}|D-[1-9]|PM-\d{1,2}|ADD-\d{2}|TPL-\d{2}|AGT-\d{2}|SQ-[A-E]\d{2}|SP-\d{2}|ST-\d{2}|R2-\d{2}|R3-\d{2})(?![\w-])/g;
  const DEC_RE = /quyết định(?: chủ kit| của chủ kit)?\s+((?:\d+(?:\s*[–-]\s*\d+)?)(?:(?:\s*,\s*|\s+và\s+)\d+(?:\s*[–-]\s*\d+)?)*)/gi;
  for (const f of MD.filter((x) => !x.startsWith('reviews/'))) {
    linesOf(f).forEach((l, i) => {
      for (const m of l.matchAll(CODE_RE)) if (!codes.has(m[1])) err('K19', loc(f, i), `mã ${m[1]} được trích nhưng không có ở sources-core.md mục 7`);
      for (const m of l.matchAll(DEC_RE)) {
        if (/^\d{4}/.test(m[1])) continue; // a date ("quyết định 2026-11-25"), not a decision number
        for (const part of m[1].split(/\s*,\s*|\s+và\s+/)) {
          const [x, y] = part.split(/\s*[–-]\s*/).map(Number);
          for (let n = x; n <= (y || x); n++) if (!decisions.has(n)) err('K19', loc(f, i), `quyết định chủ kit ${n} được trích nhưng không có ở sources-core.md mục 6`);
        }
      }
    });
  }
  info('K19', `${decisions.size} quyết định, ${codes.size} mã soát và đề xuất có định nghĩa`);
}

// ======================= K20 body layout of copied docs =======================
// Placeholder bound to a pipeline step, written into a document (doc-standard-core.md section 15, lesson W15); same
// pattern as check 11 of starter/scripts/check-docs.mjs. Used by K20 (copied docs) and K24 (files that dictate wording).
// One definition: the literal below must be the same, character for character, as the line `const STEP_PLACEHOLDER = …;`
// of every topic's starter/scripts/check-docs.mjs, or the raw string of `STEP_PLACEHOLDER = r"…"` of a Python starter's
// scripts/check_docs.py (translated to Python re there) (checked below, K20), and must match the first "Không đạt" sentence of
// doc-standard-core.md section 15 (test case of that check). Inline code spans (`…`) are skipped: they quote a sentence.
// Gate names ("chờ HITL #0") are not matched: they are valid status values and history ("sửa sau HITL #1").
const STEP_PLACEHOLDER = /(?<!\p{L})(?:(?:chờ|đợi|đọc|bổ sung|quan sát|điền|xem lại|cập nhật)(?: lại)? (?:ở |tại |sau |đến |tới )?bước \[?\d|(?:chờ|đợi) (?:đến |tới |sau )?(?:lúc|khi) viết (?:code|script)|sẽ (?:\p{L}+ ){1,3}(?:ở |tại |sau )bước \[?\d)/iu;
const stepPromise = (ln) => ln.replace(/`[^`]*`/g, '``').match(STEP_PLACEHOLDER);
{
  const own = (fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/^const STEP_PLACEHOLDER = (.*);$/m) ?? [])[1];
  for (const f of ALL.filter((x) => /^topics\/[^/]+\/starter\/scripts\/check[-_]docs\.(mjs|py)$/.test(x))) {
    const py = f.endsWith('.py');
    const theirs = (raw.get(f).match(py ? /^STEP_PLACEHOLDER = r"(.*)"$/m : /^const STEP_PLACEHOLDER = (.*);$/m) ?? [])[1];
    if (!theirs) err('K20', f, `không thấy dòng "${py ? 'STEP_PLACEHOLDER = r"…"' : 'const STEP_PLACEHOLDER = …;'}" (kiểm 11 cần cùng biểu thức với tools/check-kit.mjs)`);
    else if (theirs !== own) err('K20', f, 'STEP_PLACEHOLDER khác tools/check-kit.mjs: chép đúng từng chữ một biểu thức (doc-standard-core.md mục 15)');
  }
  const ds = 'core/doc-standard-core.md';
  if (raw.has(ds)) {
    const t = tables(ds).find((x) => /^Không đạt/.test(x.header[0] ?? ''));
    const first = t && t.rows[0] ? t.rows[0].cells[0].replace(/`/g, '') : null;
    if (!first) err('K20', ds, 'mục 15 không có bảng "Không đạt | Đạt" làm ca thử của STEP_PLACEHOLDER');
    else if (!STEP_PLACEHOLDER.test(first)) err('K20', ds, `STEP_PLACEHOLDER không bắt câu "Không đạt" đầu của mục 15: "${first}"`);
  }
}
// Same rule as check 11 of the project doc checker (starter/scripts/check-docs.mjs): files that a project receives in
// docs/qa-kit/ must not make that checker warn on day one (review PM v0.1). Agents / command go to .claude/ (skipped there).
{
  const LAYOUT_MAX = 400;
  const isLabel = (x) => /^\*\*[^*]+\*\*/.test(x);
  for (const f of MD.filter((x) => TOPICS.some((t) => (copyDest(x, t) ?? '').startsWith('docs/qa-kit/')))) {
    const lines = linesOf(f), mask = fenceMask(lines);
    let history = false;
    lines.forEach((ln, i) => {
      if (!mask[i] && /^## /.test(ln)) history = /^## (Lịch sử thay đổi|Change history)/i.test(ln);
      const promise = !mask[i] && !history && !/^\s*#/.test(ln) && stepPromise(ln);
      if (promise) warn('K20', loc(f, i), `chữ hẹn theo bước "${promise[0]}" (check-docs kiểm 11 sẽ cảnh báo ở đồ án)`);
      if (mask[i] || /^\s*(\||#|<a )/.test(ln) || !ln.trim()) return;
      const shown = ln.replace(/\]\(<?[^)>]*>?\)/g, ']').length;
      const items = Math.max((ln.match(/(?:^|[\s:·(])\d{1,2}\. (?=\S)/g) || []).length, (ln.match(/[Bb]ước \d/g) || []).length);
      if (shown > LAYOUT_MAX) warn('K20', loc(f, i), `dòng văn xuôi ${shown} ký tự (> ${LAYOUT_MAX}): tách mỗi ý một dòng`);
      else if (shown > 200 && items >= 3) warn('K20', loc(f, i), `${items} bước / ý đánh số viết liền một dòng`);
      const prev = lines[i - 1] ?? '';
      if (i > 0 && isLabel(ln) && prev.trim() && !mask[i - 1] && !/^\s*(\||#|<a )/.test(prev)) warn('K20', loc(f, i), 'khối **Nhãn** dính dòng trước');
    });
  }
}

// ======================= K22 topics that act on the target =======================
// A topic whose pipeline has "- **Tác động lên đích**: có …" (security, performance; any topic may declare it) ships safe
// defaults: every target URL in its starter (and base starter) and in the target rows of setup-env-<topic>.md is local
// (localhost, 127.0.0.1, ::1, a Docker service name without a dot, a placeholder), and a check-target script is copied
// (C-47; PM guide v0.2 section 1.8).
{
  const LOCAL = (h) => /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?|host\.docker\.internal)$/i.test(h) || !h.includes('.') || /[<>{}$]/.test(h)
    || /\.(localhost|local|internal|test|example)$/i.test(h) || /^example\.(com|org|net)$/i.test(h);
  const hostsIn = (s) => [...s.matchAll(/\bhttps?:\/\/([^/\s'"`)\]>,;]+)/gi)].map((m) => m[1].replace(/:\d+$/, '').replace(/^[^@]*@/, ''));
  for (const t of TOPICS.filter((x) => TOPIC[x].impact)) {
    const starters = [t, TOPIC[t].base].filter(Boolean).map((x) => `topics/${x}/starter/`);
    // Not target defaults: lockfiles (package registry URLs) and unit tests of a target guard, which must name
    // off-list hosts to prove they are blocked. A unit test counts as a target-guard test only when it imports the
    // guard (a module named check-target, check_target or target-guard, imported from JS or Python) or calls assertTarget /
    // assert_target (BL-52);
    // other unit tests are checked. A pinned download (sample data: URL and its SHA-256 on the same line) is not a target.
    const GUARD_TEST = /\bfrom\s+['"][^'"]*(?:check-target|check_target|target-guard)[^'"]*['"]|\bassertTarget\s*\(|^\s*(?:import\s+check_target|from\s+check_target\s+import)\b|\bassert_target\s*\(/m;
    const LOCKFILE = /\/(package-lock\.json|requirements[^/]*\.(txt|lock)|uv\.lock|poetry\.lock)$/;
    const PINNED_DOWNLOAD = /sha256["']?\s*[:=]\s*["']?[0-9a-f]{64}\b/i;
    const code = TEXT.filter((f) => starters.some((p) => f.startsWith(p)) && !f.endsWith('/README.md') && !LOCKFILE.test(f)
      && !(/\/tests\/unit\/([^/]+\.(unit\.ts|test\.mjs)|test_[^/]+\.py)$/.test(f) && GUARD_TEST.test(raw.get(f) ?? '')));
    if (!ALL.some((f) => starters.some((p) => f.startsWith(p)) && /^check[-_]target\./.test(path.posix.basename(f)))) err('K22', `topics/${t}/starter`, 'thiếu script check-target (kiểm đích trước khi chạy)');
    // Python and config files (# comments): a trailing "  # see https://…" is a comment, and the lines of a docstring
    // (a statement starting with triple quotes, up to the closing triple quotes) are documentation, not target defaults.
    // Triple quotes are counted on every line: a string opened mid-line (SQL = """) is code, its lines are checked and
    // its closing quotes do not open a docstring.
    const HASH_COMMENT = /\.(py|ya?ml|toml|conf|in|gitignore)$/;
    for (const f of code) {
      let str = null; // null | 'doc' (docstring, skipped) | 'code' (multi-line string of code, checked)
      linesOf(f).forEach((l, i) => {
        if (f.endsWith('.py')) {
          const odd = (l.match(/"""|'''/g) ?? []).length % 2 === 1;
          if (str === 'doc') { if (odd) str = null; return; }
          if (str === 'code') { if (odd) str = null; }
          else if (/^\s*[rubfRUBF]{0,2}("""|''')/.test(l)) { if (odd) str = 'doc'; return; }
          else if (odd) str = 'code';
        }
        if (/^\s*(\/\/|#|\*|\/\*)/.test(l)) return; // comments may cite documentation URLs
        if (PINNED_DOWNLOAD.test(l)) return;
        const body = HASH_COMMENT.test(f) ? l.replace(/\s#\s.*$/, '') : l.replace(/\s\/\/\s.*$/, '');
        for (const h of hostsIn(body)) if (!LOCAL(h)) err('K22', loc(f, i), `URL mặc định tới host công khai ${h} (topic ${t} tác động lên đích)`);
      });
    }
    const sf = `topics/${t}/setup-env-${t}.md`;
    if (raw.has(sf)) for (const tb of tables(sf)) for (const r of tb.rows) {
      if (!/URL|đích|host/i.test(r.cells[0])) continue;
      const row = r.cells.slice(1).join(' ');
      const bare = [...row.matchAll(/`([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?::\d+)?`/gi)].map((m) => m[1]).filter((h) => !/\.(md|mjs|js|ts|json|ya?ml|csv|env|txt|html)$/i.test(h));
      for (const h of [...hostsIn(row), ...bare]) if (!LOCAL(h)) err('K22', loc(sf, r.i), `ô đích mặc định là host công khai ${h} (topic ${t} tác động lên đích)`);
    }
  }
}

// ======================= K23 external standard codes =======================
// Codes of outside standards carry their year or version (`API1:2023`, `LLM01:2026`) and are never kit prefixes
// (doc-standard-core.md section 8, 9; PM guide v0.2 section 1.5).
{
  const STD_PREFIXES = ['LLM', 'API', 'ASI', 'WSTG', 'ASVS', 'MASVS', 'MASTG', 'CWE', 'CAPEC'];
  for (const [p, who] of prefixOwner) if (STD_PREFIXES.includes(p)) err('K23', who === 'core' ? 'tools/check-kit.mjs' : TOPIC[who.replace('topic ', '')].pipeline, `tiền tố ${p}- của kit trùng mã chuẩn ngoài`);
  for (const f of LIVE_MD) linesOf(f).forEach((l, i) => {
    // A year written on the same line ("danh sách 2026") carries the version for the whole line.
    if (/\b20\d{2}\b/.test(l)) return;
    for (const m of l.matchAll(/(?<![\w-])((?:LLM|ASI)\d{2})(?![\w:-])/g)) warn('K23', loc(f, i), `mã ${m[1]} thiếu năm hay phiên bản (vd ${m[1]}:2026)`);
  });
}

// ======================= K24 voice and removed sources =======================
// Outside material without a clear licence is rewritten in the kit's words and never cited; owner chat is never quoted
// (CLAUDE.md "Nguồn và mã", "Văn phong"). The strings are built from pieces so this file never matches itself; the file
// is skipped anyway. Add a phrase here when a new one turns up.
{
  const j = (...p) => p.join('');
  const BANNED = [
    [new RegExp(j('anh', 'dang', '28'), 'i'), 'tên nguồn ngoài đã gỡ'],
    [new RegExp(`\\b(?:${[j('testing', '-with-ai'), j('qa-testing', '-templates'), j('playwright-automation', '-testing'), j('github-workflow', '-for-qa'), j('security-testing', '-for-qa'), j('performance-testing', '-k6'), j('multi-platform', '-and-store-testing')].join('|')})\\b`, 'i'), 'tên repo của nguồn ngoài đã gỡ'],
    [new RegExp(j('[Nn]guồn', ' A(?![\\p{L}\\d])'), 'u'), 'mã nguồn đã gỡ'],
    [new RegExp(j('P → L', ' → A')), 'thứ tự nguồn cũ'],
    [new RegExp(j('thà', ' dư hơn thiếu'), 'i'), 'trích lời trò chuyện'],
    [new RegExp(j('đừng tự', ' viết'), 'i'), 'trích lời trò chuyện'],
    [new RegExp(j('cả 6', ' ý'), 'i'), 'trích lời trò chuyện'],
    [new RegExp(j('người dùng', ' (?:dặn|chốt)'), 'i'), 'kể lại trò chuyện (viết thành quy tắc kèm lý do)'],
    [new RegExp(j('theo', ' lời (?:chủ kit|người dùng|bạn)'), 'i'), 'kể lại trò chuyện (viết thành quy tắc kèm lý do)'],
  ];
  const self = 'tools/check-kit.mjs';
  for (const f of TEXT.filter((x) => /\.(md|mjs|js|ts)$/.test(x) && x !== self)) linesOf(f).forEach((l, i) => {
    for (const [re, what] of BANNED) if (re.test(l)) err('K24', loc(f, i), what);
  });
  // Files that dictate the wording of project documents (document frames, agents, orchestrator commands, topic rules and
  // pipeline) must not make agents write a placeholder bound to a pipeline step into a document, such as "chờ bước 3" or
  // "quan sát ở bước 3": the document states the current status instead (doc-standard-core.md section 15, lesson W15).
  const DICTATES = (x) => /^(agents|commands)\/[^/]+\.md$/.test(x) || /^(core|topics\/[^/]+)\/template-[^/]+\.md$/.test(x)
    || /^core\/(pipeline-principles|rules|doc-standard|kickoff-checklist)-core\.md$/.test(x)
    || /^topics\/[^/]+\/(pipeline|rules|checklist|tooling|setup-env|guide|mcp)-[^/]+\.md$/.test(x);
  for (const f of MD.filter(DICTATES)) linesOf(f).forEach((l, i) => {
    const m = stepPromise(l);
    if (m) err('K24', loc(f, i), `chữ hẹn theo bước "${m[0]}" ghi vào tài liệu: ghi trạng thái hiện tại (doc-standard-core.md mục 15)`);
  });
}

// ======================= K25 starter runs right after the copy =======================
// A fresh copy must install with `npm ci` and typecheck without hand-written stubs (trial kickoff of cluster 8-0):
// package.json comes with package-lock.json; every relative import of the starter (and base starter) points to a file of
// the starter; no name of the old sample system (label **Tên hệ thống cũ** of tooling-<topic>.md section 6) stays in
// starter code or config (README excepted: it may explain the history). Typechecking itself is too heavy for this script.
// Python starter: pyproject.toml or requirements.in comes with a lockfile (requirements*.txt or requirements*.lock, uv.lock
// or poetry.lock), and a requirements lock pins every package with == and --hash=sha256: (pip --require-hashes refuses
// anything else). Every import resolves: a local module (a top-level name found in the starter root, scripts/, db/, the
// file's folder, a folder of the pythonpath of pytest.ini / pyproject.toml, or a folder the file puts on sys.path with
// sys.path.insert(…, Path(__file__)…parent / "<dir>")) must be a module file or a package of the starter, and a folder
// without any .py file (sut/ holding sources.json) is not a package; any other name must be a module of the Python 3.12
// standard library or a package of the lockfile (distribution name with - read as _, a few known import names). An import into a folder that the
// starter's .gitignore lists as "/<dir>/" (files fetched at run time, e.g. sut/downloads/ of api-contract-pact) is skipped;
// when the folder is <dir>/downloads/ and <dir>/sources.json exists, the file must be a "path" that manifest fetches.
{
  for (const t of TOPICS) {
    const dirs = [t, TOPIC[t].base].filter(Boolean).map((x) => `topics/${x}/starter/`);
    const files = ALL.filter((f) => dirs.some((d) => f.startsWith(d)));
    if (!files.length) continue;
    const own = `topics/${t}/starter/`;
    if (raw.has(`${own}package.json`) && !ALL.includes(`${own}package-lock.json`)) err('K25', `${own}package.json`, 'thiếu package-lock.json (npm ci của bước 0 cần lockfile)');
    const PY_LOCK = /^(requirements[^/]*\.(txt|lock)|uv\.lock|poetry\.lock)$/;
    const locks = dirs.flatMap((d) => ALL.filter((f) => f.startsWith(d) && !f.slice(d.length).includes('/') && PY_LOCK.test(f.slice(d.length))));
    for (const manifest of ['pyproject.toml', 'requirements.in']) {
      if (raw.has(`${own}${manifest}`) && !ALL.some((f) => f.startsWith(own) && PY_LOCK.test(f.slice(own.length)))) err('K25', `${own}${manifest}`, 'thiếu file khoá (requirements-lock.txt hay requirements.lock có hash, uv.lock, poetry.lock) cho lần cài của bước 0');
    }
    // A requirements lock (uv.lock and poetry.lock have their own format): every requirement line pins "name==version" and
    // carries --hash=sha256: on its line or its continuation lines, else pip install --require-hashes stops at step 0.
    for (const lf of locks.filter((f) => /\/requirements[^/]*\.(txt|lock)$/.test(f) && raw.has(f))) {
      const ls = linesOf(lf);
      ls.forEach((l, i) => {
        if (!/^[A-Za-z0-9][\w.-]*(\[[\w,.-]+\])?\s*[=<>~!]/.test(l)) return;
        if (!/==/.test(l.split(';')[0])) err('K25', loc(lf, i), 'gói không ghim bằng == (file khoá phải ghim đúng bản)');
        let j = i, hashed = /--hash=sha256:[0-9a-f]{64}/.test(l);
        while (!hashed && /\\\s*$/.test(ls[j] ?? '') && j + 1 < ls.length) { j++; hashed = /--hash=sha256:[0-9a-f]{64}/.test(ls[j]); }
        if (!hashed) err('K25', loc(lf, i), 'gói thiếu --hash=sha256: (pip --require-hashes; uv pip compile --generate-hashes)');
      });
    }
    {
      // Distribution names of the lockfiles as import names; a few distributions import under another name.
      const IMPORT_NAMES = { pyyaml: 'yaml', 'python-dateutil': 'dateutil', attrs: 'attr', 'typing-extensions': 'typing_extensions', beautifulsoup4: 'bs4', pillow: 'PIL' };
      const locked = new Set(locks.filter((f) => raw.has(f)).flatMap((f) => [...raw.get(f).matchAll(/^([A-Za-z0-9][\w.-]*)(?:\[[^\]]*\])?\s*==/gm)].map((m) => m[1].toLowerCase()))
        .flatMap((n) => [n.replace(/[-.]/g, '_'), (IMPORT_NAMES[n] ?? n).replace(/[-.]/g, '_').toLowerCase()]));
      // Top-level modules of the Python 3.12 standard library (sys.stdlib_module_names without the private _names).
      const STDLIB = new Set(('__future__ abc aifc argparse array ast asyncio atexit audioop base64 bdb binascii bisect builtins bz2 cProfile calendar '
        + 'cgi cgitb chunk cmath cmd code codecs codeop collections colorsys compileall concurrent configparser contextlib contextvars copy copyreg crypt '
        + 'csv ctypes curses dataclasses datetime dbm decimal difflib dis doctest email encodings ensurepip enum errno faulthandler fcntl filecmp fileinput '
        + 'fnmatch fractions ftplib functools gc genericpath getopt getpass gettext glob graphlib grp gzip hashlib heapq hmac html http idlelib imaplib '
        + 'imghdr importlib inspect io ipaddress itertools json keyword lib2to3 linecache locale logging lzma mailbox mailcap marshal math mimetypes mmap '
        + 'modulefinder msilib msvcrt multiprocessing netrc nis nntplib nt ntpath nturl2path numbers opcode operator optparse os ossaudiodev pathlib pdb '
        + 'pickle pickletools pipes pkgutil platform plistlib poplib posix posixpath pprint profile pstats pty pwd py_compile pyclbr pydoc pydoc_data '
        + 'pyexpat queue quopri random re readline reprlib resource rlcompleter runpy sched secrets select selectors shelve shlex shutil signal site '
        + 'smtplib sndhdr socket socketserver spwd sqlite3 sre_compile sre_constants sre_parse ssl stat statistics string stringprep struct subprocess '
        + 'sunau symtable sys sysconfig syslog tabnanny tarfile telnetlib tempfile termios textwrap threading time timeit tkinter token tokenize tomllib '
        + 'trace traceback tracemalloc tty turtle types typing unicodedata unittest urllib uu uuid venv warnings wave weakref webbrowser winreg winsound '
        + 'wsgiref xdrlib xml xmlrpc zipapp zipfile zipimport zlib zoneinfo').split(' '));
      // pythonpath of pytest ("pythonpath = a b" of pytest.ini, "pythonpath = ["a", "b"]" of pyproject.toml) of each starter.
      const testPaths = dirs.flatMap((d) => [`${d}pytest.ini`, `${d}pyproject.toml`].filter((f) => raw.has(f)).flatMap((f) => {
        const m = raw.get(f).match(/^pythonpath\s*=\s*(\[[^\]]*\]|.*)$/m);
        return m ? [...m[1].matchAll(/[\w./-]+/g)].map((x) => x[0].replace(/\/$/, '')) : [];
      }));
      const PY_ROOTS = [...new Set(['', 'scripts', 'db', ...testPaths])];
      const pyHas = (dir, mod) => { const p = (dir ? dir + '/' : '') + mod.split('.').join('/'); return dirs.some((d) => ALL.includes(`${d}${p}.py`) || ALL.includes(`${d}${p}/__init__.py`)); };
      const pyTop = (dir, top) => pyHas(dir, top) || dirs.some((d) => ALL.some((f) => f.startsWith(`${d}${dir ? dir + '/' : ''}${top}/`) && f.endsWith('.py')));
      for (const f of files.filter((x) => x.endsWith('.py') && raw.has(x))) {
        const base = dirs.find((d) => f.startsWith(d));
        const here = path.posix.dirname(f.slice(base.length)).replace(/^\.$/, '');
        // sys.path.insert(0, str(Path(__file__).resolve().parent / "lib")): the folder of the file plus the literal parts.
        const inserted = [...raw.get(f).matchAll(/sys\.path\.insert\([^\n]*?Path\(__file__\)[^\n]*?\.parent((?:\s*\/\s*["'][\w.-]+["'])*)\s*\)/g)]
          .map((m) => [here, ...[...m[1].matchAll(/["']([\w.-]+)["']/g)].map((x) => x[1])].filter(Boolean).join('/'));
        const roots = [...new Set([here, ...PY_ROOTS, ...inserted])];
        linesOf(f).forEach((l, i) => {
          const m = l.match(/^\s*(?:from\s+([\w.]+)\s+import\b|import\s+([\w.]+))/);
          if (!m) return;
          const mod = m[1] ?? m[2], top = mod.split('.')[0];
          const local = roots.filter((r) => pyTop(r, top));
          if (local.length) {
            if (!local.some((r) => pyHas(r, mod))) err('K25', loc(f, i), `import "${mod}" trỏ tới module không có trong code mẫu`);
          } else if (locks.length && !STDLIB.has(top) && !locked.has(top.toLowerCase())) {
            err('K25', loc(f, i), `import "${mod}": không phải module của code mẫu, thư viện chuẩn Python hay gói của file khoá`);
          }
        });
      }
    }
    const inStarter = (rel) => dirs.some((d) => ALL.includes(d + rel));
    // Folders the starter's .gitignore keeps out of git (a line "/<dir>/"), such as sut/downloads/: files fetched at run
    // time by a script of the starter (pinned URL + SHA-256), so an import into them is not a missing starter file.
    const fetchManifest = (rel) => { for (const d of dirs) { if (!raw.has(d + rel)) continue; try { return (JSON.parse(raw.get(d + rel)).files ?? []).map((x) => x.path); } catch { return []; } } return null; };
    const ignoredDirs = dirs.flatMap((d) => (raw.get(`${d}.gitignore`) ?? '').split('\n').map((l) => l.trim()).filter((l) => /^\/[\w.-]+(\/[\w.-]+)*\/$/.test(l)).map((l) => l.slice(1)));
    const EXT = ['', '.ts', '.mts', '.js', '.mjs', '.json', '/index.ts', '/index.js'];
    for (const f of files.filter((x) => /\.(ts|mts|js|mjs)$/.test(x) && raw.has(x))) {
      const base = dirs.find((d) => f.startsWith(d));
      const relDir = path.posix.dirname(f.slice(base.length));
      linesOf(f).forEach((l, i) => {
        for (const m of l.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s+)['"](\.{1,2}\/[^'"]+)['"]/g)) {
          const rel = path.posix.normalize(path.posix.join(relDir, m[1]));
          const ig = ignoredDirs.find((x) => rel.startsWith(x));
          if (ig) {
            // A download folder with a fetch manifest next to it (<dir>/downloads/ + <dir>/sources.json): the imported
            // file must be one the manifest fetches ("path" relative to downloads/), else step 0 breaks after the copy.
            const manifest = ig.endsWith('downloads/') ? fetchManifest(`${ig.slice(0, -'downloads/'.length)}sources.json`) : null;
            if (manifest && !manifest.includes(rel.slice(ig.length))) err('K25', loc(f, i), `import "${m[1]}" trỏ vào ${ig} nhưng ${ig.slice(0, -'downloads/'.length)}sources.json không tải file đó`);
            continue;
          }
          if (!EXT.some((e) => inStarter(rel + e))) err('K25', loc(f, i), `import "${m[1]}" trỏ tới file không có trong code mẫu`);
        }
      });
    }
    const names = TOPIC[t].oldNames;
    if (names.length) {
      const re = new RegExp(names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');
      for (const f of files.filter((x) => raw.has(x) && !/(^|\/)(README\.md|package-lock\.json)$/.test(x))) linesOf(f).forEach((l, i) => {
        const m = l.match(re);
        if (m) err('K25', loc(f, i), `còn tên hệ thống cũ "${m[0]}" (tooling-${t}.md mục 6, nhãn Tên hệ thống cũ)`);
      });
    }
  }
}

// ======================= K21 real project copy (--project) =======================
if (PROJECT) {
  for (const k of Object.keys(out)) if (k !== 'K21') out[k] = { err: [], warn: [], info: [] };
  if (!fs.existsSync(PROJECT)) { err('K21', PROJECT, 'không có thư mục đồ án'); }
  else {
    // Skipped folders: .git, node_modules, plus the **Thư mục bỏ qua** (tooling-<topic>.md section 2) of the project's
    // topics and their base topics only: a topic may ship starter files in a folder another topic skips (performance-k6:
    // qa-runs/step0-smoke/, while web-api-playwright skips qa-runs).
    const own = TOPICS.filter((t) => fs.existsSync(path.join(PROJECT, 'docs/qa-kit', `pipeline-${t}.md`)));
    const SKIP = new Set(['.git', 'node_modules', ...[...own, ...own.map((t) => TOPIC[t].base).filter(Boolean)].flatMap((t) => TOPIC[t].skip)]);
    const pAll = (() => { const acc = []; const w = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name) || SKIP.has(path.relative(PROJECT, path.join(d, e.name)).split(path.sep).join('/'))) continue; const q = path.join(d, e.name); if (e.isDirectory()) w(q); else acc.push(path.relative(PROJECT, q).split(path.sep).join('/')); } }; w(PROJECT); return acc; })();
    const has = new Set(pAll);
    const topics = TOPICS.filter((t) => has.has(`docs/qa-kit/pipeline-${t}.md`));
    if (!topics.length) err('K21', 'docs/qa-kit/', 'không thấy pipeline-<topic>.md của topic nào');
    for (const t of topics) {
      const copiedAgents = [...ALWAYS_COPIED, ...TOPIC[t].agents];
      const expected = ALL.map((f) => [f, copyDest(f, t)]).filter(([f, d]) => d && (!f.startsWith('agents/') || f === 'agents/README.md' || copiedAgents.includes(path.posix.basename(f, '.md'))));
      // Sample set of the starter (feature folder example/ or a file *_example.<ext>, unit-test fixtures excluded):
      // tooling-<topic>.md section 6 lets a project remove it as a whole when not needed. Wholly absent: not reported
      // (info); partly absent: each missing file is an error, as any other file of the copy table.
      const isSample = (d) => /(^|\/)example\/|_example\.[a-z]+$/.test(d) && !d.startsWith('docs/') && !d.startsWith('tests/unit/');
      const sample = expected.filter(([, d]) => isSample(d));
      const sampleGone = sample.length > 0 && sample.every(([, d]) => !has.has(d));
      if (sampleGone) info('K21', `bộ mẫu của code mẫu đã gỡ trọn (${sample.length} file; tooling-${t}.md mục 6)`);
      for (const [f, d] of expected) {
        if (!has.has(d)) { if (!(sampleGone && isSample(d))) err('K21', d, `thiếu (bảng copy: ${f})`); continue; }
        // Kit docs must stay as copied (decision: do not edit the kit inside a project); starter code is adjusted at step 0.
        // The setup-env form is filled in the copy (CK-KICKOFF-02), so it is expected to differ.
        if (d.startsWith('docs/qa-kit/') && d !== 'docs/qa-kit/README.md' && !/^docs\/qa-kit\/setup-env-[^/]+\.md$/.test(d) && raw.has(f) && fs.readFileSync(path.join(PROJECT, d), 'utf8').replace(/\r/g, '') !== raw.get(f).replace(/\r/g, '')) warn('K21', d, `khác bản ${f} của kit (sửa tài liệu kit trong đồ án?)`);
      }
      for (const x of pAll.filter((y) => /^\.claude\/agents\/[^/]+\.md$/.test(y))) if (!copiedAgents.includes(path.posix.basename(x, '.md'))) err('K21', x, 'agent ngoài danh sách "Agent tham gia" của topic');
      // tools: of each copied agent = kit tools + topic tool layer for shared agents (CK-KICKOFF-21).
      // Same fallback as tools/kickoff-copy.mjs: a topic without its own tool table takes the table of its base topic.
      const own = toolLayer(t);
      const layer = own.file || !TOPIC[t].base ? own : toolLayer(TOPIC[t].base);
      for (const a of copiedAgents) {
        const d = `.claude/agents/${a}.md`;
        if (!has.has(d) || !agentTools[a]) continue;
        const m = fs.readFileSync(path.join(PROJECT, d), 'utf8').replace(/\r/g, '').match(/^tools:\s*(.*)$/m);
        const got = (m?.[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean);
        const want = [...agentTools[a], ...(SHARED_AGENTS.includes(a) ? (layer.tools[a] ?? []).filter((x) => !agentTools[a].includes(x)) : [])];
        const miss = want.filter((x) => !got.includes(x)), extra = got.filter((x) => !want.includes(x));
        if (miss.length || extra.length) err('K21', d, `dòng tools: khác gốc + lớp công cụ của topic (thiếu ${miss.join(', ') || '–'}; thừa ${extra.join(', ') || '–'})`);
      }
      for (const x of pAll.filter((y) => /^\.claude\/.*README\.md$/i.test(y))) err('K21', x, 'README không được đặt trong .claude/');
      if (has.has('docs/qa-kit/README.md') && /<vX\.Y\.Z>|<topic>|<số agent>/.test(fs.readFileSync(path.join(PROJECT, 'docs/qa-kit/README.md'), 'utf8'))) err('K21', 'docs/qa-kit/README.md', 'bản đồ còn ô <…> chưa điền');
      // Package name placeholder of a starter (kickoff-copy.mjs --name fills it; CK-KICKOFF-07, Khuyến nghị: Cảnh báo).
      for (const p of ['package.json', 'package-lock.json', 'pyproject.toml']) if (has.has(p) && fs.readFileSync(path.join(PROJECT, p), 'utf8').includes('"<ten-do-an>"')) warn('K21', p, 'tên gói còn "<ten-do-an>": copy lại với kickoff-copy.mjs --name=<tên-gói> hoặc sửa ở package.json, package-lock.json, pyproject.toml');
      // Kit version label (pipeline-principles-core.md section 7). The map and the orchestrator state template are both
      // written by kickoff-copy.mjs from ONE value, so a difference between them is a mechanical fact (hand edit or a copy
      // mixed from two kit builds): Lỗi. Placeholder left, wrong form, CLAUDE.md and ai-log #1 (written by the AI) differ:
      // Cảnh báo (CK-KICKOFF-07, 12, 13 Khuyến nghị for these parts).
      const LABEL_RE = /^v\d+\.\d+\.\d+(?:-dev\+[0-9a-f]{7,40}(?:\.dirty)?)?$/;
      const readP = (p) => (has.has(p) ? fs.readFileSync(path.join(PROJECT, p), 'utf8').replace(/\r/g, '') : null);
      const cmdText = readP('.claude/commands/qa-orchestrator.md');
      const mapLabel = ((readP('docs/qa-kit/README.md') ?? '').match(/^- \*\*Phiên bản kit\*\*:\s*(\S+)\s*$/m) ?? [])[1] ?? null;
      const cmdLabel = ((cmdText ?? '').match(/"kit_version":\s*"([^"]*)"/) ?? [])[1] ?? null;
      if (cmdLabel === '<vX.Y.Z>') warn('K21', '.claude/commands/qa-orchestrator.md', 'khuôn trạng thái còn kit_version "<vX.Y.Z>": copy bằng kickoff-copy.mjs hoặc điền nhãn phiên bản kit');
      for (const [p, v] of [['docs/qa-kit/README.md', mapLabel], ['.claude/commands/qa-orchestrator.md', cmdLabel]]) if (v && v !== '<vX.Y.Z>' && !LABEL_RE.test(v)) warn('K21', p, `nhãn phiên bản kit "${v}" sai dạng vX.Y.Z hoặc vX.Y.Z-dev+<sha7>[.dirty] (pipeline-principles-core.md mục 7)`);
      if (mapLabel && cmdLabel && mapLabel !== '<vX.Y.Z>' && cmdLabel !== '<vX.Y.Z>' && mapLabel !== cmdLabel) err('K21', '.claude/commands/qa-orchestrator.md', `kit_version "${cmdLabel}" khác dòng Phiên bản kit "${mapLabel}" của docs/qa-kit/README.md (cả hai do kickoff-copy.mjs ghi từ một giá trị)`);
      const label = mapLabel && mapLabel !== '<vX.Y.Z>' ? mapLabel : cmdLabel && cmdLabel !== '<vX.Y.Z>' ? cmdLabel : null;
      if (label) {
        const own = ((readP('CLAUDE.md') ?? '').match(/^- \*\*Phiên bản kit\*\*:\s*(.+?)\s*$/m) ?? [])[1];
        if (own !== undefined && own.split(/\s/)[0] !== label) warn('K21', 'CLAUDE.md', `dòng Phiên bản kit "${own}" khác nhãn "${label}" của bản copy (docs/qa-kit/README.md; CK-KICKOFF-12)`);
        const row1 = (readP('docs/ai-log.md') ?? '').split('\n').find((l) => /^\|\s*1\s*\|/.test(l));
        if (row1 !== undefined && !row1.includes(label)) warn('K21', 'docs/ai-log.md', `mục #1 không ghi nhãn phiên bản kit "${label}" (CK-KICKOFF-13)`);
      }
      if (has.has('docs/qa-kit/template-qa-kit-map-core.md')) warn('K21', 'docs/qa-kit/template-qa-kit-map-core.md', 'khung bản đồ không copy giữ tên');
    }
    const KIT_ONLY = /`(BACKLOG\.md|CHANGELOG\.md|tools\/check-kit\.mjs)`|bản gom `AGENTS\.md`/;
    for (const f of pAll.filter((x) => x.endsWith('.md') && (x.startsWith('docs/') || x.startsWith('.claude/') || x === 'CLAUDE.md'))) {
      const text = fs.readFileSync(path.join(PROJECT, f), 'utf8').replace(/\r/g, '');
      const lines = text.split('\n'), mask = fenceMask(lines);
      lines.forEach((l, i) => {
        for (const [re, what] of PRIV) if (re.test(l)) err('K21', `${f}:${i + 1}`, what);
        if (KIT_ONLY.test(l) && !/chỉ ở kit|repo kit|của kit/.test(l)) warn('K21', `${f}:${i + 1}`, 'nhắc file chỉ ở kit mà không ghi "chỉ ở kit"');
        if (mask[i]) return;
        for (const m of stripInlineCode(l).matchAll(LINK_RE)) {
          const target = m[2];
          if (/^(https?:|mailto:|#)/.test(target)) continue;
          const q = path.posix.normalize(path.posix.join(path.posix.dirname(f), target.split('#')[0]));
          // A link that leaves the project root (e.g. to the kit next to it) is an error even when the target exists here.
          if (q.startsWith('../') || q === '..' || path.posix.isAbsolute(q)) err('K21', `${f}:${i + 1}`, `link "${target}" ra ngoài đồ án`);
          else if (!has.has(q) && !fs.existsSync(path.join(PROJECT, q))) err('K21', `${f}:${i + 1}`, `link "${target}" gãy`);
        }
      });
    }
    info('K21', `đồ án ${path.basename(PROJECT)}: ${pAll.length} file, topic ${topics.join(', ') || '–'}`);
  }
} else info('K21', 'bỏ qua: thêm --project=<thư mục đồ án> để kiểm một bản copy thật');

// ======================= report =======================
let nErr = 0, nWarn = 0;
console.log(`check-kit: ${ALL.length} file, ${MD.length} md, ${AGENTS.length} agent, ${mermaidBlocks.length} sơ đồ Mermaid, topic ${TOPICS.join(', ')}`);
if (PROJECT) console.log('K1–K20, K22 → K25: không chạy ở chế độ --project (chỉ K21 kiểm bản copy)');
for (const [k, r] of Object.entries(out)) {
  nErr += r.err.length; nWarn += r.warn.length;
  if (PROJECT && k !== 'K21') continue;
  console.log(`${k.padEnd(4)} ${RULES[k].padEnd(62, ' ')} Lỗi ${r.err.length}, Cảnh báo ${r.warn.length}`);
}
for (const [k, r] of Object.entries(out)) {
  for (const e of r.err) console.log(`  [${k}] Lỗi: ${e}`);
  const w = VERBOSE ? r.warn : r.warn.slice(0, 10);
  for (const e of w) console.log(`  [${k}] Cảnh báo: ${e}`);
  if (w.length < r.warn.length) console.log(`  [${k}] … thêm ${r.warn.length - w.length} cảnh báo (--verbose)`);
  for (const e of r.info) console.log(`  [${k}] ${e}`);
}
if (STATS) {
  console.log('Số đếm:');
  for (const [k, v] of Object.entries(stats)) console.log(`  ${k}: ${v}`);
  for (const [k, v] of Object.entries(ckFamilies)) console.log(`  ${k}: ${v}`);
}
console.log(`Tổng: Lỗi ${nErr}, Cảnh báo ${nWarn}`);
process.exit(nErr ? 1 : 0);
