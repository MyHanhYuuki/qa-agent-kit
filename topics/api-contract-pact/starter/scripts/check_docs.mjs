#!/usr/bin/env node
// Document checker of a contract project: node scripts/check_docs.mjs [feature]
// (default: every folder of qa-runs/ plus README.md, CLAUDE.md, docs/). Mechanical defects only, before the qa-reviewer.
// Checks (❌ error, exit 1; ⚠️ warning):
//    1 line endings: CRLF in md / csv / json
//    2 relative markdown links: the target exists inside the project
//    3 test-cases.csv, viewpoint.csv: header equal to the frame (TC_HEADER below, tooling-api-contract-pact.md section 5), no row longer
//    4 ids: TC-nnn well formed and unique; viewpoint_id points to a VP-nn of viewpoint.csv (warning when empty while
//      viewpoint.csv exists); linked_ac points to an AC-n of requirement/requirement.md; part is one of
//      consumer, provider, negative, resilience, manual; pair is A, B or empty; viewpoint.csv: VP-nn unique, axis of VP_AXES, scope in or out; contract_ref holds IA-nn, IB-nn, NC-n, RS-n or RS-NC (several with ;)
//    6 gates: a feature with an official run record needs Chốt HITL #0 (intake.md), #1 (q-and-a.md), #2
//      (contract-plan.md) filled (scripts/lib/gates.mjs, the same check as run_tests.mjs --official)
//    7 privacy: e-mail addresses outside reserved test domains, machine paths of a user folder
//    8 run records under run-results/: JSON readable, mode official, no password (key or inside a connection URL)
//    9 reviews/*.md: the label Kết luận (and Kết luận lượt n) holds exactly Đạt, Cần sửa or Phải làm lại
//   10 gate written before the review of its step (warning): Chốt HITL #0 / #1 / #2 written while
//      reviews/review-intake.md / review-test-design.md / review-test-impl.md is missing
//   11 body layout (warning): a placeholder bound to a pipeline step outside "## Lịch sử thay đổi"; headings and files
//      under reviews/ are skipped (doc-standard-core.md section 15; same expression as the kit checker)
//   12 opening length, counted like wc -w over the paragraph after the title and the list right under it: README.md over
//      85 words is an error, over 80 a warning (doc-standard-core.md section 1 rule 3: ~80 words, tolerance 85), so the
//      number comes from the checker, not from a review; docs/*.md over 85 is a warning (docs/qa-kit/ skipped: kit files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GATES, gateIssues, labelLine, written } from './lib/gates.mjs';
import { readCsv, split } from './lib/csv.mjs';

const STEP_PLACEHOLDER = /(?<!\p{L})(?:(?:chờ|đợi|đọc|bổ sung|quan sát|điền|xem lại|cập nhật)(?: lại)? (?:ở |tại |sau |đến |tới )?bước \[?\d|(?:chờ|đợi) (?:đến |tới |sau )?(?:lúc|khi) viết (?:code|script)|sẽ (?:\p{L}+ ){1,3}(?:ở |tại |sau )bước \[?\d)/iu;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const RESERVED = /@([a-z0-9-]+\.)*(example\.(com|net|org)|test|invalid|example|localhost)$|@users\.noreply\.github\.com$/i;
const MACHINE_PATH = /\b[A-Za-z]:[\\/](Users|Documents and Settings)[\\/][^\\/\s]+|\/(home|Users)\/[a-z][\w.-]*\//;
const LINK = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const PASSWORD = /\w+:\/\/[^/\s:@"]+:[^@\s"]+@|"(?:password|passwd|pwd)"\s*:/i;
const VERDICT = /^\**(Đạt|Cần sửa|Phải làm lại)\**\.?\s*$/;
const VERDICT_LABEL = /^- \*\*Kết luận(?: lượt \d+)?\*\*:/;
export const OPENING_WARN = 80, OPENING_MAX = 85;
const GATE_REVIEWS = { 'Chốt HITL #0': 'review-intake.md', 'Chốt HITL #1': 'review-test-design.md', 'Chốt HITL #2': 'review-test-impl.md' };

// The 16 columns of the shared test case frame, then part, pair, contract_ref of the contract topic.
export const TC_HEADER = ['tc_id', 'viewpoint_id', 'title', 'preconditions', 'steps', 'expected_result', 'test_data_ref', 'priority', 'type',
  'technique', 'automation_feasibility', 'linked_ac', 'tags', 'status', 'notes', 'screen', 'part', 'pair', 'contract_ref'];
export const TC_PARTS = ['consumer', 'provider', 'negative', 'resilience', 'manual'];
const CONTRACT_REF = /^(IA-\d{2}|IB-\d{2}|NC-\d+|RS-\d+|RS-NC)$/;
export const VP_HEADER = ["viewpoint_id", "axis", "description", "priority", "linked_ac", "scope", "source", "screen", "pair"];
export const VP_AXES = ["interaction", "field", "provider-state", "error-path", "deploy", "negative-control", "resilience"];

/** Words of the opening of a Markdown text: the paragraph after the # title and the list right under it (wc -w). */
export function openingWords(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  let i = 0;
  if (lines[0] === '---') i = lines.indexOf('---', 1) + 1;
  while (i < lines.length && !lines[i].trim()) i++;
  if (!/^# /.test(lines[i] ?? '')) return null;
  i++;
  const take = [];
  while (i < lines.length && !lines[i].trim()) i++;
  while (i < lines.length && lines[i].trim() && !/^(#|```|~~~|\|)/.test(lines[i])) take.push(lines[i++]);
  while (i < lines.length && !lines[i].trim()) i++;
  if (!/^\s*- /.test(take[0] ?? '')) while (i < lines.length && /^\s*- /.test(lines[i])) take.push(lines[i++]);
  return take.join(' ').split(/\s+/).filter(Boolean).length;
}

function filesOf(root, rel) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) return [];
  if (fs.statSync(p).isFile()) return [rel];
  const out = [];
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const q = `${rel}/${e.name}`;
    if (e.isDirectory()) out.push(...filesOf(root, q)); else out.push(q);
  }
  return out.sort();
}

export function check(root, feature) {
  const errors = [], warns = [];
  const qa = path.join(root, 'qa-runs');
  const features = feature ? [feature] : fs.existsSync(qa) ? fs.readdirSync(qa, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
  let files = features.flatMap((ft) => filesOf(root, `qa-runs/${ft}`));
  if (!feature) files = files.concat(['README.md', 'CLAUDE.md', 'docs'].flatMap((x) => filesOf(root, x)));
  for (const f of files.filter((x) => /\.(md|csv|json)$/.test(x))) {
    const raw = fs.readFileSync(path.join(root, f));
    if (raw.includes('\r\n')) errors.push(`1 ${f}: CRLF (lưu LF)`);
    const lines = raw.toString('utf8').replace(/\r/g, '').split('\n');
    lines.forEach((line, i) => {
      for (const m of line.matchAll(EMAIL)) if (!RESERVED.test(m[0])) errors.push(`7 ${f}:${i + 1}: email ${m[0]} (riêng tư)`);
      if (MACHINE_PATH.test(line)) errors.push(`7 ${f}:${i + 1}: đường dẫn máy có tên người dùng`);
    });
    if (f.endsWith('.json') && f.includes('/run-results/')) {
      const text = lines.join('\n');
      if (PASSWORD.test(text)) errors.push(`8 ${f}: có mật khẩu (khoá password hay URL có mật khẩu)`);
      try { if (JSON.parse(text).mode !== 'official') errors.push(`8 ${f}: mode khác official trong run-results/`); } catch { errors.push(`8 ${f}: JSON hỏng`); }
    }
    if (!f.endsWith('.md')) continue;
    let fence = false, history = false;
    const reviewDoc = f.includes('/reviews/');
    lines.forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
      if (fence) return;
      if (line.startsWith('## ')) history = /^## (Lịch sử thay đổi|Change history)/i.test(line);
      const plain = line.replace(/`[^`]*`/g, '``');
      for (const m of plain.matchAll(LINK)) {
        const target = m[1];
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        const q = path.resolve(path.dirname(path.join(root, f)), target.split('#')[0]);
        const relq = path.relative(root, q);
        if (relq.startsWith('..') || path.isAbsolute(relq)) errors.push(`2 ${f}:${i + 1}: link ${target} ra ngoài đồ án`);
        else if (!fs.existsSync(q)) errors.push(`2 ${f}:${i + 1}: link ${target} gãy`);
      }
      if (!history && !reviewDoc && !line.trimStart().startsWith('#') && STEP_PLACEHOLDER.test(plain)) warns.push(`11 ${f}:${i + 1}: chữ hẹn theo bước (ghi trạng thái hiện tại, doc-standard-core.md mục 15)`);
    });
  }
  if (!feature) {
    for (const f of files.filter((x) => (x === 'README.md' || (x.startsWith('docs/') && !x.startsWith('docs/qa-kit/'))) && x.endsWith('.md'))) {
      const n = openingWords(fs.readFileSync(path.join(root, f), 'utf8'));
      if (n === null) continue;
      if (f === 'README.md' && n > OPENING_MAX) errors.push(`12 ${f}: phần mở đầu ${n} từ (đếm như wc -w; chuẩn ~${OPENING_WARN}, dung sai ${OPENING_MAX}; doc-standard-core.md mục 1)`);
      else if (n > (f === 'README.md' ? OPENING_WARN : OPENING_MAX)) warns.push(`12 ${f}: phần mở đầu ${n} từ (chuẩn ~${OPENING_WARN}, dung sai ${OPENING_MAX})`);
    }
  }
  for (const ft of features) {
    const r = checkFeature(root, ft);
    errors.push(...r.errors);
    warns.push(...r.warns);
  }
  return { errors, warns };
}

function checkFeature(root, ft) {
  const errors = [], warns = [];
  const base = path.join(root, 'qa-runs', ft);
  const req = path.join(base, 'requirement', 'requirement.md');
  const acs = new Set(fs.existsSync(req) ? [...fs.readFileSync(req, 'utf8').matchAll(/^(?:- \*\*|\|\s*|#+\s*)(AC-\d+)\b/gm)].map((m) => m[1]) : []);
  const vpIds = fs.existsSync(path.join(base, 'viewpoint.csv')) ? new Set(readCsv(path.join(base, 'viewpoint.csv')).rows.map((r) => r.viewpoint_id)) : null;
  const tcf = path.join(base, 'test-cases.csv');
  if (fs.existsSync(tcf)) {
    const { header, rows } = readCsv(tcf);
    if (header.join(',') !== TC_HEADER.join(',')) errors.push(`3 qa-runs/${ft}/test-cases.csv: dòng tiêu đề khác khuôn (${header.length} cột, khuôn ${TC_HEADER.length})`);
    const seen = new Set();
    rows.forEach((r, n) => {
      const where = `qa-runs/${ft}/test-cases.csv:${n + 2}`;
      if (r.__extra) errors.push(`3 ${where}: dòng nhiều ô hơn tiêu đề`);
      const tc = r.tc_id ?? '';
      if (!/^TC-\d{3}$/.test(tc)) errors.push(`4 ${where}: tc_id "${tc}" sai dạng TC-nnn`);
      else if (seen.has(tc)) errors.push(`4 ${where}: ${tc} lặp`);
      seen.add(tc);
      for (const ac of split(r.linked_ac)) if (acs.size && !acs.has(ac)) errors.push(`4 ${where}: ${ac} không có trong requirement/requirement.md`);
      for (const vp of split(r.viewpoint_id)) if (vpIds && !vpIds.has(vp)) errors.push(`4 ${where}: ${vp} không có trong viewpoint.csv`);
      if (vpIds && !split(r.viewpoint_id).length) warns.push(`4 ${where}: ${tc} để trống viewpoint_id (viewpoint.csv có ${vpIds.size} điểm)`);
      if (r.part && !TC_PARTS.includes(r.part)) errors.push(`4 ${where}: part "${r.part}" ngoài ${TC_PARTS.join(', ')}`);
      if (r.pair && !['A', 'B'].includes(r.pair)) errors.push(`4 ${where}: pair "${r.pair}" khác A, B`);
      for (const x of split(r.contract_ref)) if (!CONTRACT_REF.test(x)) errors.push(`4 ${where}: contract_ref "${x}" khác IA-nn, IB-nn, NC-n, RS-n, RS-NC`);
    });
  }
  const vpf = path.join(base, 'viewpoint.csv');
  if (fs.existsSync(vpf)) {
    const { header, rows } = readCsv(vpf);
    if (header.join(',') !== VP_HEADER.join(',')) errors.push(`3 qa-runs/${ft}/viewpoint.csv: dòng tiêu đề khác khuôn (${header.length} cột, khuôn ${VP_HEADER.length})`);
    const seen = new Set();
    rows.forEach((r, n) => {
      const where = `qa-runs/${ft}/viewpoint.csv:${n + 2}`;
      if (r.__extra) errors.push(`3 ${where}: dòng nhiều ô hơn tiêu đề`);
      if (!/^VP-\d{2,3}$/.test(r.viewpoint_id ?? '') || seen.has(r.viewpoint_id)) errors.push(`4 ${where}: viewpoint_id "${r.viewpoint_id}" sai dạng VP-nn hay lặp`);
      seen.add(r.viewpoint_id);
      if (!VP_AXES.includes(r.axis)) errors.push(`4 ${where}: axis "${r.axis}" ngoài ${VP_AXES.join(', ')}`);
      if (!['in', 'out'].includes(r.scope)) errors.push(`4 ${where}: scope "${r.scope}" khác in, out`);
      if (r.pair && !['A', 'B'].includes(r.pair)) errors.push(`4 ${where}: pair "${r.pair}" khác A, B`);
      for (const ac of split(r.linked_ac)) if (acs.size && !acs.has(ac)) errors.push(`4 ${where}: ${ac} không có trong requirement/requirement.md`);
    });
  }
  const rv = path.join(base, 'reviews');
  for (const f of fs.existsSync(rv) ? fs.readdirSync(rv).filter((x) => x.endsWith('.md')).sort() : []) {
    fs.readFileSync(path.join(rv, f), 'utf8').replace(/\r/g, '').split('\n').forEach((line, i) => {
      if (VERDICT_LABEL.test(line) && !VERDICT.test(line.split('**:')[1].trim())) errors.push(`9 qa-runs/${ft}/reviews/${f}:${i + 1}: kết luận ngoài Đạt, Cần sửa, Phải làm lại (agent qa-reviewer)`);
    });
  }
  for (const [gf, name] of GATES) {
    if (written(labelLine(path.join(base, gf), name)) && !fs.existsSync(path.join(rv, GATE_REVIEWS[name]))) warns.push(`10 qa-runs/${ft}/${gf}: ${name} đã ghi nhưng chưa có reviews/${GATE_REVIEWS[name]} (nhãn cổng ghi sau review của bước)`);
  }
  const rr = path.join(base, 'run-results');
  if (fs.existsSync(rr) && fs.readdirSync(rr).some((x) => /^run-.*\.json$/.test(x))) errors.push(...gateIssues(root, ft).map((x) => `6 ${x}`));
  return { errors, warns };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { errors, warns } = check(root, process.argv[2]);
  for (const e of errors) console.log(`❌ ${e}`);
  for (const w of warns) console.log(`⚠️ ${w}`);
  console.log(`check_docs: ${errors.length} lỗi, ${warns.length} cảnh báo`);
  process.exitCode = errors.length ? 1 : 0;
}
