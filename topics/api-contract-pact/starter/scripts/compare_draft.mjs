#!/usr/bin/env node
// Compares the newest draft run of a feature with its newest valid official run: node scripts/compare_draft.mjs <feature>
// Why: CI runs a draft of every feature (official runs need the human gates and happen on a local machine). A feature
// whose official run found bugs fails its draft too, so the exit code of the draft alone keeps CI red while the bugs
// stay open, and an always-red CI hides a new failure. CI asks instead: does the draft reproduce the official run?
// - the draft is the newest file of test-results/contract-draft/<feature>/ (an unreadable file fails, never an older
//   draft instead), ran on the code of today (code_hash), is valid (passed, failed, incomplete) and not older than the
//   official run;
// - same tests (part + name) with the same outcome each (a test that now passes is a difference too: repeat the
//   official run);
// - a test failing in both fails at the same place of the test file (where) with the same exception type;
// - every negative control recorded in the official run is recorded again, red the same way (case, red, where);
// - x/N of the resilience tests is printed for both runs; only the outcome decides.
// No valid official run yet: the draft must have run all four parts and passed.
// Exit 0 same; 1 different or draft not valid; 2 wrong input (no feature, no draft).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VALID, codeHash, testKey } from './lib/record.mjs';

const ALL_PARTS = ['consumer', 'provider', 'negative', 'resilience'];
export const DRAFT_DIR = (root, feature) => path.join(root, 'test-results', 'contract-draft', feature);

function runs(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^run-.*\.json$/.test(f)).sort().map((f) => path.join(dir, f)) : [];
}

export function latestOfficial(dir) {
  const ok = [];
  for (const f of runs(dir)) {
    try {
      const r = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (r.mode === 'official' && r.valid && VALID.includes(r.outcome)) ok.push(r);
    } catch { /* unreadable official record: check_docs.mjs reports it */ }
  }
  return ok.at(-1) ?? null;
}

const sig = (t) => (t.outcome === 'failed' ? `${String(t.where ?? '').replace(/\\/g, '/')}|${t.exc ?? ''}` : null);
const ncs = (t) => (t.properties?.negative_control ?? []).map((n) => `${n.case}|${n.red}|${n.where}`).sort();

export function compare(draft, official) {
  if (!VALID.includes(draft.outcome) || !draft.valid) return [`lần nháp ${draft.run_id} không hợp lệ: ${draft.outcome} ${JSON.stringify(draft.reasons ?? [])}`];
  if (official && String(draft.run_id) < String(official.run_id)) return [`lần nháp ${draft.run_id} cũ hơn lần chính thức ${official.run_id}: chạy nháp lại`];
  if (!official) {
    const missing = ALL_PARTS.filter((p) => !(draft.parts ?? []).includes(p));
    if (missing.length) return [`chưa có lần chính thức hợp lệ: lần nháp phải chạy đủ bốn phần (thiếu ${missing.join(', ')}); chạy run_tests.mjs <feature> --draft không có --part`];
    return draft.outcome === 'passed' ? [] : [`chưa có lần chính thức hợp lệ, lần nháp phải đạt: ${draft.outcome}`];
  }
  const problems = [];
  const d = new Map(draft.tests.map((t) => [testKey(t), t]));
  const o = new Map(official.tests.map((t) => [testKey(t), t]));
  for (const k of [...o.keys()].filter((k) => !d.has(k)).sort()) problems.push(`thiếu ở lần nháp: ${k}`);
  for (const k of [...d.keys()].filter((k) => !o.has(k)).sort()) problems.push(`không có ở lần chính thức: ${k}`);
  for (const k of [...d.keys()].filter((k) => o.has(k)).sort()) {
    const a = d.get(k), b = o.get(k);
    if (a.outcome !== b.outcome) problems.push(`${k}: chính thức ${b.outcome}, nháp ${a.outcome}`);
    else if (sig(a) !== sig(b)) problems.push(`${k}: hỏng ở chỗ khác: chính thức ${sig(b)}, nháp ${sig(a)}`);
    const lost = ncs(b).filter((x) => !ncs(a).includes(x));
    if (lost.length) problems.push(`${k}: đối chứng âm của lần chính thức không có ở lần nháp: ${lost.join('; ')}`);
  }
  return problems;
}

export function main(argv = process.argv.slice(2), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')) {
  if (argv.length !== 1) { console.log('Dùng: node scripts/compare_draft.mjs <feature>'); return 2; }
  const feature = argv[0];
  if (!fs.existsSync(path.join(root, 'qa-runs', feature))) { console.log(`Không có qa-runs/${feature}/`); return 2; }
  const files = runs(DRAFT_DIR(root, feature));
  if (!files.length) { console.log(`Không có lần nháp của ${feature} ở test-results/contract-draft/`); return 2; }
  let draft;
  try { draft = JSON.parse(fs.readFileSync(files.at(-1), 'utf8')); } catch (e) { console.log(`${feature}: lần nháp mới nhất ${path.basename(files.at(-1))} không đọc được (${e.name}): chạy nháp lại`); return 1; }
  if (draft.code_hash !== codeHash(root)) { console.log(`${feature}: lần nháp ${draft.run_id} chạy trên code khác code hiện tại (code_hash): chạy nháp lại`); return 1; }
  const official = latestOfficial(path.join(root, 'qa-runs', feature, 'run-results'));
  if (official && official.code_hash !== draft.code_hash) console.log(`Lưu ý: code đã đổi sau ${official.run_id}; RTM ghi kết quả cũ là Hết hiệu lực`);
  for (const t of draft.tests ?? []) for (const x of t.properties?.x_of_n ?? []) {
    const ot = official?.tests.find((y) => testKey(y) === testKey(t));
    console.log(`x/N ${testKey(t)}: nháp ${x.x}/${x.n}, chính thức ${(ot?.properties?.x_of_n ?? []).map((y) => `${y.x}/${y.n}`).join(', ') || '–'}`);
  }
  const problems = compare(draft, official);
  const ref = official ? official.run_id : 'chưa có lần chính thức';
  if (problems.length) {
    console.log(`${feature}: lần nháp ${draft.run_id} khác ${ref}:`);
    for (const p of problems) console.log(`  - ${p}`);
    return 1;
  }
  console.log(`${feature}: lần nháp ${draft.run_id} khớp ${ref} từng test (${draft.results?.passed ?? 0} passed, ${draft.results?.failed ?? 0} failed)`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
