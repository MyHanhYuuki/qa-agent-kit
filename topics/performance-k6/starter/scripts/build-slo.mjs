#!/usr/bin/env node
// SLO table of a feature, generated from the tables and the official runs: NFR -> scenarios -> runs -> min / median / max
// -> verdict. Writes qa-runs/<feature>/slo.md; CI rebuilds it and compares with the committed file.
// Usage: npm run slo -- <feature>      (no argument: every folder of qa-runs/ with nfr.csv)
// Columns: baseline runs (role baseline), control runs (role control: fault injected, must fail the NFR), other official
// runs (role official: stress, spike, soak, rerun). Values are the measured value of the NFR threshold in each run.
// Verdict of an NFR (pipeline-performance-k6.md, rule on repeated runs):
//   N/A                       no baseline / official run scores it (never counted as passed)
//   đạt                       ≥ 3 runs, every run meets the threshold, and a control run of this NFR failed it
//   chưa đủ bằng chứng        every run meets it, but fewer than 3 runs or no red control run
//   không đạt                 the threshold failed in ≥ 3 runs
//   chưa kết luận             the threshold failed in 1 or 2 runs (rerun before calling it a bug)
// Only records with mode "official" are read; drafts never reach qa-runs/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseNfr, parseScenarios, listIds, nfrThreshold } from '../k6/lib/config.js';

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const fmt = (v) => (v === null || v === undefined ? '-' : Number.isInteger(v) ? String(v) : String(Number(v.toFixed(3))));
const spread = (vals) => (vals.length ? `${vals.length} lần; ${fmt(Math.min(...vals))} / ${fmt(median(vals))} / ${fmt(Math.max(...vals))}` : '-');

/** Runs of a feature folder (official records only), sorted by run id. */
export function loadRuns(dir) {
  const rr = path.join(dir, 'run-results');
  if (!fs.existsSync(rr)) return [];
  return fs.readdirSync(rr).filter((f) => /^run-.*\.json$/.test(f)).sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(rr, f), 'utf8'))).filter((r) => r.mode === 'official');
}

/** Rows of the SLO table: one per NFR. */
export function sloRows(nfr, scenarios, runs) {
  return nfr.map((n) => {
    const scns = scenarios.filter((s) => listIds(s.nfr_ids).includes(n.id)).map((s) => s.id);
    let key = null, expr = null;
    try { ({ key, expr } = nfrThreshold(n)); } catch { /* bad row: check-k6 reports it */ }
    const hits = (role) => runs.filter((r) => r.role === role && scns.includes(r.scenario?.id)).map((r) => {
      const t = (r.thresholds ?? []).find((x) => x.key === key && x.expr === expr);
      return t ? { run: r.run_id, ok: t.ok, value: t.value } : null;
    }).filter(Boolean);
    const baseline = hits('baseline'), official = hits('official'), control = hits('control');
    const scored = [...baseline, ...official];
    const fails = scored.filter((x) => !x.ok).length;
    const redControl = control.filter((x) => !x.ok).length;
    let verdict;
    if (String(n.approved).toLowerCase() !== 'yes') verdict = 'N/A (chưa duyệt)';
    else if (!scored.length) verdict = 'N/A';
    else if (fails >= 3) verdict = 'không đạt';
    else if (fails > 0) verdict = 'chưa kết luận';
    else if (scored.length >= 3 && redControl > 0) verdict = 'đạt';
    else verdict = 'chưa đủ bằng chứng';
    const values = (xs) => xs.map((x) => x.value).filter((v) => typeof v === 'number');
    return { id: n.id, journey: n.journey, threshold: key ? `${key} ${expr}` : `${n.metric} ${n.stat} ${n.threshold}`, scns, baseline: spread(values(baseline)), control: control.length ? `${redControl}/${control.length} đỏ` : '-', official: spread(values(official)), fails, runs: scored.length, verdict };
  });
}

export function sloMarkdown(feature, rows, runs) {
  const by = (v) => rows.filter((r) => r.verdict === v).length;
  const na = rows.filter((r) => r.verdict.startsWith('N/A')).length;
  const lines = [
    `# Bảng SLO của feature ${feature}`,
    '',
    'Bảng sinh bởi scripts/build-slo.mjs từ nfr.csv, scenarios.csv và các lần chạy chính thức trong run-results/; không sửa tay.',
    '',
    `- **Kết quả**: đạt ${by('đạt')}, không đạt ${by('không đạt')}, chưa kết luận ${by('chưa kết luận')}, chưa đủ bằng chứng ${by('chưa đủ bằng chứng')}, N/A ${na} (trên ${rows.length} NFR)`,
    `- **Nguồn**: ${runs.length} lần chạy chính thức${runs.length ? ` (${runs[0].run_id} → ${runs[runs.length - 1].run_id})` : ''}`,
    '- **Cách đọc**: giá trị là số đo của chính biểu thức ngưỡng (ms cho thời gian, tỉ lệ 0–1 cho rate); ô "n lần; min / trung vị / max"',
    '',
    '## Bảng SLO',
    '',
    '| NFR | Hành trình | Ngưỡng | Kịch bản | Baseline | Đối chứng | Chính thức khác | Kết luận |',
    '|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.id} | ${r.journey} | \`${r.threshold}\` | ${r.scns.join(', ') || '-'} | ${r.baseline} | ${r.control} | ${r.official} | ${r.verdict} |`),
    '',
    '## Lần chạy',
    '',
    '| Lần chạy | Vai | Kịch bản | Mã thoát k6 | Kết cục |',
    '|---|---|---|---|---|',
    ...runs.map((r) => `| ${r.run_id} | ${r.role} | ${r.scenario?.id ?? '-'} | ${r.k6_exit_code} | ${r.outcome} |`),
  ];
  return `${lines.join('\n')}\n`;
}

export function buildSlo(dir, feature) {
  const nfr = parseNfr(fs.readFileSync(path.join(dir, 'nfr.csv'), 'utf8'));
  const scn = fs.existsSync(path.join(dir, 'scenarios.csv')) ? parseScenarios(fs.readFileSync(path.join(dir, 'scenarios.csv'), 'utf8')) : [];
  const runs = loadRuns(dir);
  return sloMarkdown(feature, sloRows(nfr, scn, runs), runs);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve('qa-runs');
  const arg = process.argv[2];
  const features = arg ? [arg] : fs.existsSync(root) ? fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'nfr.csv'))) : [];
  if (arg && !fs.existsSync(path.join(root, arg, 'nfr.csv'))) { console.error(`Không có qa-runs/${arg}/nfr.csv`); process.exit(2); }
  for (const f of features) {
    const out = path.join(root, f, 'slo.md');
    fs.writeFileSync(out, buildSlo(path.join(root, f), f));
    const first = fs.readFileSync(out, 'utf8').split('\n').find((l) => l.startsWith('- **Kết quả**'));
    console.log(`qa-runs/${f}/slo.md: ${first ? first.replace('- **Kết quả**: ', '') : 'đã ghi'}`);
  }
  if (!features.length) console.log('build-slo: chưa có feature nào có nfr.csv');
}
