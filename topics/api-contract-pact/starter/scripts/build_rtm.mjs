#!/usr/bin/env node
// Requirement traceability matrix: node scripts/build_rtm.mjs <feature>  ->  qa-runs/<feature>/rtm.md (never edited by hand)
// Reads requirement/requirement.md (AC-n), test-cases.csv, run-results/run-*.json and, when present, the first table
// of defects.md whose header has Bug (or Mã), TC and Trạng thái (optional column AC): every bug is listed with its
// status on the rows of its TCs and of their ACs; a bug without TC goes on the row of its AC and is a warning.
// A result counts only from a VALID OFFICIAL run (passed, failed, incomplete; never run-error, invalid-env, a draft).
// Status of a TC: every test carrying its id in every valid official run of the current code_hash counts, the worst
// wins (Failed > Lỗi chạy > Skipped > Todo > Passed); several runs of the same code are listed under "chạy lại cùng
// code"; x/N add up. Only results of another code_hash: Hết hiệu lực (C-05). No valid official run: Chưa chạy.
// An AC is "Đạt" only when it has TCs and every one is Passed. Exit 0; 1 when the feature folder or the CSV is missing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeHash } from './lib/record.mjs';
import { readCsv, split } from './lib/csv.mjs';

const STATUS = { passed: 'Passed', failed: 'Failed', skipped: 'Skipped', todo: 'Todo' };
const ORDER = ['Failed', 'Lỗi chạy', 'Skipped', 'Todo', 'Passed'];
const worst = (xs) => xs.reduce((a, b) => (ORDER.indexOf(b) < ORDER.indexOf(a) ? b : a), 'Passed');

export function resultsByTc(runs, hash) {
  const per = {};
  for (const run of [...runs].sort((a, b) => String(a.run_id).localeCompare(String(b.run_id)))) {
    if (run.mode !== 'official' || !run.valid) continue;
    const seen = {};
    for (const t of run.tests ?? []) for (const tc of t.tc ?? []) {
      const e = (seen[tc] ??= { st: [], reps: [] });
      e.st.push(STATUS[t.outcome] ?? 'Lỗi chạy');
      e.reps.push(...(t.properties?.x_of_n ?? []));
    }
    for (const [tc, e] of Object.entries(seen)) (per[tc] ??= []).push({ id: run.run_id, cur: run.code_hash === hash, ...e });
  }
  const res = {};
  for (const [tc, items] of Object.entries(per)) {
    const cur = items.filter((x) => x.cur);
    if (!cur.length) { res[tc] = { status: 'Hết hiệu lực', tests: '–', runs: items.map((x) => x.id), x_of_n: '', note: 'kết quả của code cũ: chạy lại' }; continue; }
    const rows = cur.map((x) => ({ id: x.id, s: worst(x.st), p: x.st.filter((s) => s === 'Passed').length, n: x.st.length }));
    const reps = {};
    for (const x of cur) for (const r of x.reps) { const a = (reps[r.what ?? ''] ??= [0, 0]); a[0] += r.x; a[1] += r.n; }
    res[tc] = {
      status: worst(rows.map((r) => r.s)), tests: `${rows.reduce((a, r) => a + r.p, 0)}/${rows.reduce((a, r) => a + r.n, 0)}`, runs: rows.map((r) => r.id),
      x_of_n: Object.entries(reps).map(([w, [x, n]]) => `${x}/${n} ${w}`.trim()).join('; '),
      note: rows.length > 1 ? `chạy lại cùng code: ${rows.map((r) => `${r.s} ${r.p}/${r.n}`).join(' → ')}` : '',
    };
  }
  return res;
}

/** [[bug, [TC], status, [AC]]] of defects.md, or null when the file is missing. */
export function defects(file) {
  if (!fs.existsSync(file)) return null;
  const out = [];
  let cols = null;
  for (const line of fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n')) {
    if (!line.startsWith('|')) { if (cols && out.length) break; cols = null; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!cols) {
      const names = cells.map((c) => c.replace(/^[* ]+|[* ]+$/g, ''));
      const bug = names.findIndex((c) => c === 'Bug' || c === 'Mã');
      if (bug >= 0 && names.includes('TC') && names.includes('Trạng thái')) cols = [bug, names.indexOf('TC'), names.indexOf('Trạng thái'), names.indexOf('AC')];
      continue;
    }
    if (/^[-: ]*$/.test(cells[0])) continue;
    const m = /\bBUG-\d+\b/.exec(cells[cols[0]] ?? '');
    if (m) out.push([m[0], (cells[cols[1]] ?? '').match(/\bTC-\d{3}\b/g) ?? [], ((cells[cols[2]] ?? '').split(/\s+/)[0] || '?').replace(/[`*]/g, ''), cols[3] >= 0 ? (cells[cols[3]] ?? '').match(/\bAC-\d+\b/g) ?? [] : []]);
  }
  return out;
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function build(root, feature) {
  const fdir = path.join(root, 'qa-runs', feature);
  if (!fs.existsSync(path.join(fdir, 'test-cases.csv'))) throw new Error(`không có qa-runs/${feature}/test-cases.csv`);
  const req = path.join(fdir, 'requirement', 'requirement.md');
  const acs = fs.existsSync(req) ? [...new Set([...fs.readFileSync(req, 'utf8').matchAll(/^(?:- \*\*|\|\s*|#+\s*)(AC-\d+)\b/gm)].map((m) => m[1]))] : [];
  const { rows } = readCsv(path.join(fdir, 'test-cases.csv'));
  const rr = path.join(fdir, 'run-results');
  const runs = fs.existsSync(rr) ? fs.readdirSync(rr).filter((f) => /^run-.*\.json$/.test(f)).sort().map((f) => JSON.parse(fs.readFileSync(path.join(rr, f), 'utf8'))) : [];
  const res = resultsByTc(runs, codeHash(root));
  const ids = new Set(rows.map((r) => r.tc_id));
  const warns = Object.keys(res).filter((tc) => !ids.has(tc)).map((tc) => `${tc} có kết quả nhưng không có trong test-cases.csv`);
  const bugs = defects(path.join(fdir, 'defects.md'));
  const bugsOf = {}, bugsOfAc = {};
  for (const [bug, tcs, status, bacs] of bugs ?? []) {
    for (const tc of tcs) (bugsOf[tc] ??= []).push(`${bug} (${status})`);
    warns.push(...tcs.filter((tc) => !ids.has(tc)).map((tc) => `${bug} ở defects.md trỏ ${tc} không có trong test-cases.csv`));
    if (!tcs.length) {
      for (const ac of bacs) (bugsOfAc[ac] ??= []).push(`${bug} (${status})`);
      warns.push(`${bug} ở defects.md không trỏ TC nào: ${bacs.length ? `gắn vào dòng ${bacs.join(', ')}` : 'không vào dòng nào của RTM'}`);
    }
  }
  const valid = runs.filter((r) => r.mode === 'official' && r.valid);
  const last = valid.sort((a, b) => String(a.run_id).localeCompare(String(b.run_id))).at(-1);
  const lines = [`# RTM của feature ${feature}`, '',
    'Ma trận truy vết AC → TC → kết quả lần chạy chính thức hợp lệ → bug, sinh bằng `scripts/build_rtm.mjs`; không sửa tay.', '',
    `- **Lần chạy đọc được**: ${runs.length}, hợp lệ chính thức ${valid.length}`,
    `- **Lần chạy chính thức mới nhất**: ${last ? `${last.run_id}, commit ${last.commit ?? '–'}, consumer version ${last.consumer_version ?? '–'}` : 'chưa có'}`,
    `- **Bug**: ${bugs ? `${bugs.length} ở defects.md` : 'chưa có defects.md'}`,
    `- **AC**: ${acs.length}; TC ${rows.length}`,
    '- **Luật**: mọi test của TC trong mọi lần chạy chính thức hợp lệ của code hiện tại, xấu nhất thắng',
    '', '## Theo AC', '', '| AC | TC | Kết quả TC | Kết luận AC | Bug |', '|---|---|---|---|---|'];
  for (const ac of acs) {
    const tcs = rows.filter((r) => split(r.linked_ac).includes(ac)).map((r) => r.tc_id);
    const st = tcs.map((tc) => res[tc]?.status ?? 'Chưa chạy');
    const verdict = tcs.length && st.every((s) => s === 'Passed') ? 'Đạt' : st.some((s) => s === 'Failed') ? 'Không đạt' : 'Cần xem lại';
    const b = [...new Set([...tcs.flatMap((tc) => bugsOf[tc] ?? []), ...(bugsOfAc[ac] ?? [])])];
    lines.push(`| ${ac} | ${tcs.join(', ') || '–'} | ${st.join(', ') || '–'} | ${verdict} | ${b.join('; ') || '–'} |`);
  }
  lines.push('', '## Chi tiết', '', '| TC | Tiêu đề | Phần | Cặp | Tham chiếu | Kết quả | Test đạt | x/N | Lần chạy | Bug | Ghi chú |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const x = res[r.tc_id] ?? {};
    lines.push(`| ${r.tc_id} | ${cell(r.title)} | ${cell(r.part) || '–'} | ${cell(r.pair) || '–'} | ${cell(r.contract_ref) || '–'} | ${x.status ?? 'Chưa chạy'} | ${x.tests ?? '–'} | ${cell(x.x_of_n) || '–'} | ${(x.runs ?? []).join(', ') || '–'} | ${(bugsOf[r.tc_id] ?? []).join('; ') || '–'} | ${cell(x.note) || '–'} |`);
    if (!res[r.tc_id] && r.automation_feasibility === 'automatable') warns.push(`${r.tc_id} automatable chưa có kết quả hợp lệ`);
  }
  if (warns.length) lines.push('', '## Cảnh báo', '', ...warns.map((w) => `- ${w}`));
  fs.writeFileSync(path.join(fdir, 'rtm.md'), `${lines.join('\n')}\n`);
  return { res, warns };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const argv = process.argv.slice(2);
  if (argv.length !== 1) { console.log('Cần đúng một tham số: <feature>'); process.exitCode = 2; } else {
    try {
      const { res, warns } = build(root, argv[0]);
      console.log(`rtm: qa-runs/${argv[0]}/rtm.md, ${Object.keys(res).length} TC có kết quả, ${warns.length} cảnh báo`);
    } catch (e) { console.log(e.message); process.exitCode = 1; }
  }
}
