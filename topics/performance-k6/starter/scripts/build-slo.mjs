#!/usr/bin/env node
// SLO table of a feature, generated from the tables and the official runs: NFR -> scenarios -> runs -> min / median / max
// -> verdict. Writes qa-runs/<feature>/slo.md; CI rebuilds it and compares with the committed file.
// Usage:
//   npm run slo -- <feature>      (no argument: every folder of qa-runs/ with an nfr.csv that has rows)
//   npm run slo -- <feature> --exclude=run-<UTC> --label=<nhãn> --reason="<lý do>"   (marks one run as not counted)
//   npm run slo -- <feature> --decide=NFR-n --q=Qn --reason="<lý do>"   (HITL #3 decision "không đạt", see below)
// Columns: baseline runs (role baseline), control runs (role control: fault injected, must fail the NFR), other official
// runs (role official: stress, spike, soak, rerun). Values are the measured value of the NFR threshold in each run.
// A run scores NFRs only when it is valid (tooling-performance-k6.md section 4, build-slo):
//   - outcome thresholds-ok / thresholds-failed (control run: control-red-on-target); run-error, empty-metric,
//     canary-abort, load-not-delivered never score;
//   - shape other than smoke and ci (they prove the script and the gate, not an NFR);
//   - the main scenario ran ≥ 95 % of the planned iterations, dropped ≤ 1 %, and k6 ran the planned duration;
//   - clean working tree (dirty false), not excluded with a label (generator-saturated, env-issue, script-issue,
//     data-issue) through --exclude;
//   - same environment fingerprint (code_hash, image digests, container limits) as the newest valid baseline run.
//   A threshold measured on 0 samples never scores. Every run not counted is listed with its reason in slo.md.
// Verdict of an NFR (pipeline-performance-k6.md, rule on repeated runs), on valid runs only:
//   N/A                       no valid baseline / official run scores it (never counted as passed)
//   đạt                       ≥ 3 runs, every run meets the threshold, and a valid control run failed this NFR's threshold
//   chưa đủ bằng chứng        every run meets it, but fewer than 3 runs or no red control run
//   không đạt                 the threshold failed in ≥ 3 runs
//   chưa kết luận             the threshold failed in 1 or 2 runs (rerun before calling it a bug)
// HITL #3 decision (pipeline-performance-k6.md section 6.1, lesson H13): canary-abort / load-not-delivered at stress or
// spike score no NFR, so the approved NFR of that shape stays N/A. When the reviewer chooses "không đạt" (the system stopped
// answering or could not hold the rate), --decide writes it to qa-runs/<feature>/slo-decisions.json with the question Qn of
// q-and-a.md; it applies only while no valid run scores the NFR, and slo.md shows the question and the reason.
// The two other choices need no code: approved = no in nfr.csv (PF-16), or a rerun after the VU sizing is fixed.
// One control run counts for every NFR whose threshold failed in it (a slowdown can fail latency and dropped iterations).
// Only records with mode "official" are read; drafts never reach qa-runs/.
// Section "Theo phần của lần chạy": p95 of each journey per part of a soak run (tag phase: early / mid / late, k6/lib/config.js
// phaseOf), with the change from early to late; a slow degradation over a long run shows here. Reported only, never scored.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseNfr, parseScenarios, listIds, nfrThreshold, LOAD_TOLERANCE, NOT_SCORING_SHAPES, PHASES } from '../k6/lib/config.js';
import { SCORED_OUTCOMES, CONTROL_OK } from './lib/run-record.mjs';

export const DECISIONS_FILE = 'slo-decisions.json';
export const DECIDE_SHAPES = ['stress', 'spike'];
export const DECIDE_OUTCOMES = ['canary-abort', 'load-not-delivered'];
export const EXCLUDE_LABELS = ['generator-saturated', 'env-issue', 'script-issue', 'data-issue'];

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

/** Environment fingerprint of a run (PF-07): code hash, image references and local digests, container limits. */
export function fingerprint(r) {
  const images = Object.fromEntries(Object.entries(r.images ?? {}).sort().map(([k, v]) => [k, [v?.ref ?? null, ...[...(v?.local_digests ?? [])].sort()]]));
  const limits = Object.fromEntries(Object.entries(r.limits ?? {}).sort().map(([k, v]) => [k, v ? [v.cpus ?? null, v.memory_mib ?? null] : null]));
  return JSON.stringify({ code: r.code_hash ?? null, images, limits });
}

/** Reason a run cannot count (fingerprint aside), or null. */
export function runProblem(r) {
  if (r.excluded) return `loại (${r.excluded.label}): ${r.excluded.reason}`;
  if (r.dirty === true) return 'cây làm việc bẩn (dirty)';
  if (r.role === 'control') return r.outcome === CONTROL_OK ? null : `kết cục ${r.outcome}`;
  if (!SCORED_OUTCOMES.includes(r.outcome)) return `kết cục ${r.outcome}`;
  if (NOT_SCORING_SHAPES.includes(r.scenario?.shape)) return `hình ${r.scenario.shape} không chấm NFR`;
  const planned = r.planned?.iterations, a = r.actual ?? {};
  if (typeof planned === 'number' && planned > 0) {
    if (!((a.main_iterations ?? 0) >= planned * (1 - LOAD_TOLERANCE.iterations))) return `tải thiếu: ${a.main_iterations ?? 0}/${planned} iteration`;
    if ((a.main_dropped_iterations ?? 0) > Math.floor(planned * LOAD_TOLERANCE.dropped)) return `bỏ ${a.main_dropped_iterations} iteration`;
  }
  if (typeof r.planned?.seconds === 'number' && !(r.k6_duration_s >= r.planned.seconds - 1)) return `dừng sớm: ${r.k6_duration_s}/${r.planned.seconds} s`;
  return null;
}

/** Validity of every run: Map run_id -> reason it does not count (null = counts). */
export function runValidity(runs) {
  const res = new Map(runs.map((r) => [r.run_id, runProblem(r)]));
  const ok = runs.filter((r) => res.get(r.run_id) === null);
  const ref = [...ok].reverse().find((r) => r.role === 'baseline') ?? [...ok].reverse().find((r) => r.role !== 'control') ?? null;
  if (ref) for (const r of ok) if (fingerprint(r) !== fingerprint(ref)) res.set(r.run_id, `khác dấu vân tay của ${ref.run_id}`);
  return res;
}

/** Rows of the SLO table: one per NFR. */
export function sloRows(nfr, scenarios, runs, validity = runValidity(runs), decisions = {}) {
  return nfr.map((n) => {
    const scns = scenarios.filter((s) => listIds(s.nfr_ids).includes(n.id)).map((s) => s.id);
    let key = null, expr = null;
    try { ({ key, expr } = nfrThreshold(n)); } catch { /* bad row: check-k6 reports it */ }
    const hits = (role) => runs.filter((r) => r.role === role && scns.includes(r.scenario?.id) && validity.get(r.run_id) === null).map((r) => {
      const t = (r.thresholds ?? []).find((x) => x.key === key && x.expr === expr);
      return t && t.samples !== 0 ? { run: r.run_id, ok: t.ok, value: t.value } : null;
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
    const decision = verdict === 'N/A' && decisions[n.id] ? decisions[n.id] : null;
    if (decision) verdict = decision.verdict;
    const values = (xs) => xs.map((x) => x.value).filter((v) => typeof v === 'number');
    return { id: n.id, journey: n.journey, approved: String(n.approved).toLowerCase() === 'yes', threshold: key ? `${key} ${expr}` : `${n.metric} ${n.stat} ${n.threshold}`, scns, baseline: spread(values(baseline)), control: control.length ? `${redControl}/${control.length} đỏ` : '-', redControl, official: spread(values(official)), fails, runs: scored.length, verdict, decision };
  });
}

const PHASE_KEY = /^http_req_duration\{journey:([^,}]+),phase:(early|mid|late)\}$/;

/**
 * p95 per part (early / mid / late) of each soak run that recorded the phase tag; change_pct = late vs early. Only runs
 * that count (runValidity) and are not control runs: a control soak injects its own slowdown and would read as a trend.
 */
export function phaseRows(runs, validity = runValidity(runs)) {
  const res = [];
  for (const r of runs.filter((x) => x.scenario?.shape === 'soak' && x.role !== 'control' && validity.get(x.run_id) === null)) {
    const by = {};
    for (const [k, v] of Object.entries(r.metrics ?? {})) {
      const m = PHASE_KEY.exec(k);
      if (m && typeof v?.['p(95)'] === 'number') (by[m[1]] ??= {})[m[2]] = Number(v['p(95)'].toFixed(3));
    }
    for (const [journey, p] of Object.entries(by).sort()) {
      const row = { run: r.run_id, shape: r.scenario.shape, journey, ...Object.fromEntries(PHASES.map((x) => [x, p[x] ?? null])) };
      row.change_pct = row.early > 0 && row.late !== null ? Number((((row.late - row.early) / row.early) * 100).toFixed(1)) : null;
      res.push(row);
    }
  }
  return res;
}

const load = (r) => (r.planned?.iterations ? `${r.actual?.main_iterations ?? '-'}/${r.planned.iterations}, bỏ ${r.actual?.main_dropped_iterations ?? '-'}` : '-');

export function sloMarkdown(feature, rows, runs, validity = runValidity(runs)) {
  const by = (v) => rows.filter((r) => r.verdict === v).length;
  const na = rows.filter((r) => r.verdict.startsWith('N/A')).length;
  const notCounted = runs.filter((r) => validity.get(r.run_id) !== null);
  const noControl = rows.filter((r) => r.approved && !r.redControl && !r.decision).map((r) => r.id);
  const verdictCell = (r) => (r.decision ? `${r.verdict} (quyết định HITL #3, ${r.decision.q}: ${r.decision.reason})` : r.verdict);
  const lines = [
    `# Bảng SLO của feature ${feature}`,
    '',
    'Bảng sinh bởi scripts/build-slo.mjs từ nfr.csv, scenarios.csv và các lần chạy chính thức trong run-results/; không sửa tay.',
    '',
    `- **Kết quả**: đạt ${by('đạt')}, không đạt ${by('không đạt')}, chưa kết luận ${by('chưa kết luận')}, chưa đủ bằng chứng ${by('chưa đủ bằng chứng')}, N/A ${na} (trên ${rows.length} NFR)`,
    `- **Nguồn**: ${runs.length} lần chạy chính thức${runs.length ? ` (${runs[0].run_id} → ${runs[runs.length - 1].run_id})` : ''}, ${runs.length - notCounted.length} lần tính vào kết luận, ${notCounted.length} lần không tính (lý do ở bảng "Lần chạy")`,
    `- **NFR đã duyệt chưa có ca đối chứng đỏ**: ${noControl.length ? noControl.join(', ') : 'không có'}`,
    '- **Cách đọc**: giá trị là số đo của chính biểu thức ngưỡng (ms cho thời gian, tỉ lệ 0–1 cho rate); ô "n lần; min / trung vị / max"',
    '',
    '## Bảng SLO',
    '',
    '| NFR | Hành trình | Ngưỡng | Kịch bản | Baseline | Đối chứng | Chính thức khác | Kết luận |',
    '|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.id} | ${r.journey} | \`${r.threshold}\` | ${r.scns.join(', ') || '-'} | ${r.baseline} | ${r.control} | ${r.official} | ${verdictCell(r)} |`),
    '',
    '## Lần chạy',
    '',
    '| Lần chạy | Vai | Kịch bản | Hình | Mã thoát k6 | Kết cục | Iteration thật / kế hoạch | Tính vào kết luận |',
    '|---|---|---|---|---|---|---|---|',
    ...runs.map((r) => `| ${r.run_id} | ${r.role} | ${r.scenario?.id ?? '-'} | ${r.scenario?.shape ?? '-'} | ${r.k6_exit_code} | ${r.outcome} | ${load(r)} | ${validity.get(r.run_id) ?? 'có'} |`),
  ];
  const phases = phaseRows(runs, validity);
  if (phases.length) {
    const pct = (x) => (x === null ? '-' : `${x > 0 ? '+' : ''}${x} %`);
    lines.push('', '## Theo phần của lần chạy', '',
      'p95 (ms) của từng hành trình theo ba phần của lần soak tính vào kết luận, không gồm ca đối chứng (tag `phase`); chỉ để đọc xu hướng, không chấm NFR.', '',
      '| Lần chạy | Hình | Hành trình | Đầu | Giữa | Cuối | Cuối so với đầu |', '|---|---|---|---|---|---|---|',
      ...phases.map((p) => `| ${p.run} | ${p.shape} | ${p.journey} | ${fmt(p.early)} | ${fmt(p.mid)} | ${fmt(p.late)} | ${pct(p.change_pct)} |`));
  }
  return `${lines.join('\n')}\n`;
}

export function buildSlo(dir, feature) {
  const nfr = parseNfr(fs.readFileSync(path.join(dir, 'nfr.csv'), 'utf8'));
  const scn = fs.existsSync(path.join(dir, 'scenarios.csv')) ? parseScenarios(fs.readFileSync(path.join(dir, 'scenarios.csv'), 'utf8')) : [];
  const runs = loadRuns(dir);
  const validity = runValidity(runs);
  return sloMarkdown(feature, sloRows(nfr, scn, runs, validity, loadDecisions(dir)), runs, validity);
}

/** HITL #3 decisions of a feature: { "NFR-n": { verdict, q, reason, runs } } ({} without the file). */
export function loadDecisions(dir) {
  const f = path.join(dir, DECISIONS_FILE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
}

/**
 * --decide: records the HITL #3 choice "không đạt" for an approved NFR whose stress / spike runs ended canary-abort or
 * load-not-delivered and that no valid run scores (verdict N/A). The question Qn of q-and-a.md holds the decision.
 */
export function decideNfr(dir, nfrId, q, reason) {
  const nfr = parseNfr(fs.readFileSync(path.join(dir, 'nfr.csv'), 'utf8'));
  const scn = fs.existsSync(path.join(dir, 'scenarios.csv')) ? parseScenarios(fs.readFileSync(path.join(dir, 'scenarios.csv'), 'utf8')) : [];
  const n = nfr.find((x) => x.id === nfrId);
  if (!n) throw new Error(`không có ${nfrId} trong nfr.csv`);
  if (String(n.approved).toLowerCase() !== 'yes') throw new Error(`${nfrId} chưa duyệt: không cần quyết định`);
  if (!/^Q\d+$/.test(q || '')) throw new Error('--q phải là mã câu hỏi Qn của q-and-a.md, nơi ghi quyết định HITL #3');
  if (!String(reason || '').trim()) throw new Error('--reason trống: ghi lý do kèm số đo (vd 503 từ giây 40, bỏ 30 % iteration)');
  const runs = loadRuns(dir);
  const validity = runValidity(runs);
  const scns = scn.filter((s) => listIds(s.nfr_ids).includes(n.id)).map((s) => s.id);
  const evidence = runs.filter((r) => r.role !== 'control' && !r.excluded && r.dirty !== true && scns.includes(r.scenario?.id)
    && DECIDE_SHAPES.includes(r.scenario?.shape) && DECIDE_OUTCOMES.includes(r.outcome)).map((r) => r.run_id);
  if (!evidence.length) throw new Error(`${nfrId}: không có lần chạy chính thức stress, spike nào kết cục ${DECIDE_OUTCOMES.join(' hay ')}`);
  if (sloRows([n], scn, runs, validity)[0].verdict !== 'N/A') throw new Error(`${nfrId} đã có lần chạy hợp lệ chấm: kết luận theo luật lặp, không ghi quyết định`);
  const all = loadDecisions(dir);
  all[nfrId] = { verdict: 'không đạt', q, reason: String(reason).trim(), runs: evidence };
  fs.writeFileSync(path.join(dir, DECISIONS_FILE), `${JSON.stringify(all, null, 2)}\n`);
  return loadDecisions(dir)[nfrId];
}

/** --exclude: writes { label, reason } into one official run record; the run stays listed in slo.md with that reason. */
export function excludeRun(dir, runIdArg, label, reason) {
  const f = path.join(dir, 'run-results', `${runIdArg}.json`);
  if (!/^run-[0-9TZ]+$/.test(runIdArg) || !fs.existsSync(f)) throw new Error(`không có run-results/${runIdArg}.json`);
  if (!EXCLUDE_LABELS.includes(label)) throw new Error(`--label phải là một trong ${EXCLUDE_LABELS.join(', ')} (threshold-breach, spec-gap là kết quả, không loại được)`);
  if (!String(reason || '').trim()) throw new Error('--reason trống: ghi lý do loại, có số đo (vd CPU qp-k6 95 %)');
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  r.excluded = { label, reason: String(reason).trim() };
  fs.writeFileSync(f, `${JSON.stringify(r, null, 2)}\n`);
  return JSON.parse(fs.readFileSync(f, 'utf8')).excluded;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve('qa-runs');
  const args = process.argv.slice(2);
  const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const arg = args.find((a) => !a.startsWith('--'));
  if (arg && !fs.existsSync(path.join(root, arg, 'nfr.csv'))) { console.error(`Không có qa-runs/${arg}/nfr.csv`); process.exit(2); }
  if (opt('exclude')) {
    if (!arg) { console.error('--exclude cần tên feature'); process.exit(2); }
    try { excludeRun(path.join(root, arg), opt('exclude'), opt('label'), opt('reason')); } catch (e) { console.error(`build-slo: ${e.message}`); process.exit(2); }
    console.log(`qa-runs/${arg}/run-results/${opt('exclude')}.json: không tính (${opt('label')})`);
  }
  if (opt('decide')) {
    if (!arg) { console.error('--decide cần tên feature'); process.exit(2); }
    try { decideNfr(path.join(root, arg), opt('decide'), opt('q'), opt('reason')); } catch (e) { console.error(`build-slo: ${e.message}`); process.exit(2); }
    console.log(`qa-runs/${arg}/${DECISIONS_FILE}: ${opt('decide')} không đạt (quyết định HITL #3, ${opt('q')})`);
  }
  const hasRows = (d) => { try { return parseNfr(fs.readFileSync(path.join(root, d, 'nfr.csv'), 'utf8')).length > 0; } catch { return true; } };
  const all = arg ? [arg] : fs.existsSync(root) ? fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'nfr.csv'))) : [];
  const features = all.filter(hasRows);
  for (const f of all.filter((d) => !features.includes(d))) console.log(`qa-runs/${f}: nfr.csv chưa có NFR, không ghi slo.md`);
  for (const f of features) {
    const out = path.join(root, f, 'slo.md');
    fs.writeFileSync(out, buildSlo(path.join(root, f), f));
    const first = fs.readFileSync(out, 'utf8').split('\n').find((l) => l.startsWith('- **Kết quả**'));
    console.log(`qa-runs/${f}/slo.md: ${first ? first.replace('- **Kết quả**: ', '') : 'đã ghi'}`);
  }
  if (!all.length) console.log('build-slo: chưa có feature nào có nfr.csv');
}
