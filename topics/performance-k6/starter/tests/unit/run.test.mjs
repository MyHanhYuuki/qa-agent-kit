// Unit tests of scripts/run-k6.mjs (arguments), scripts/lib/docker.mjs, scripts/lib/run-record.mjs, scripts/build-slo.mjs,
// scripts/check-target.mjs. No Docker, no network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, faultEnv, faultRules } from '../../scripts/run-k6.mjs';
import { composeImages, isPinned, parseStatsLine, summarizeStats, mib } from '../../scripts/lib/docker.mjs';
import { runId, exitMeaning, promHistogram, histDelta, extractK6, outcome, measured } from '../../scripts/lib/run-record.mjs';
import { sloRows, sloMarkdown } from '../../scripts/build-slo.mjs';
import { isAllowed, loadTargets } from '../../scripts/check-target.mjs';
import { parseNfr, parseScenarios, NFR_HEADER, SCN_HEADER } from '../../k6/lib/config.js';

const STARTER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('run-k6 arguments: exactly one of --official / --draft; fault from scenario notes; control needs a fault; official fault needs --control', () => {
  const ok = parseArgs(['f1', '--scn=SCN-02', '--official', '--role=baseline']);
  assert.deepEqual([ok.errors, ok.role], [[], 'baseline']);
  assert.equal(parseArgs(['f1', '--scn=SCN-02', '--official']).role, 'official');
  assert.equal(parseArgs(['f1', '--scn=SCN-02', '--draft']).role, 'draft');
  assert.match(parseArgs(['f1', '--scn=SCN-02']).errors.join(), /đúng một/);
  assert.match(parseArgs(['f1', '--scn=SCN-02', '--official', '--draft']).errors.join(), /đúng một/);
  assert.match(parseArgs(['f1', '--official']).errors.join(), /--scn/);
  assert.match(parseArgs(['--scn=SCN-02', '--official']).errors.join(), /feature/);
  const c = parseArgs(['f1', '--scn=SCN-02', '--official', '--control=NFR-1', '--app-env=QUICKPIZZA_DELAY_RECOMMENDATIONS_API_PIZZA_POST=500ms']);
  assert.deepEqual([c.errors, c.role, c.appEnv], [[], 'control', { QUICKPIZZA_DELAY_RECOMMENDATIONS_API_PIZZA_POST: '500ms' }]);
  assert.equal(faultRules({ official: true, control: 'NFR-1', fault: {} }).includes('--control cần'), true);
  assert.match(faultRules({ official: true, control: null, fault: { QUICKPIZZA_DELAY_X: '1s' } }), /--control=NFR-n/);
  assert.equal(faultRules({ official: false, control: null, fault: { QUICKPIZZA_DELAY_X: '1s' } }), null);
  assert.equal(faultRules({ official: true, control: 'NFR-1', fault: { QUICKPIZZA_DELAY_X: '1s' } }), null);
  assert.deepEqual(faultEnv('ca đối chứng: QUICKPIZZA_DELAY_RECOMMENDATIONS_API_PIZZA_POST=500ms; QUICKPIZZA_DB=x, ghi chú'), { QUICKPIZZA_DELAY_RECOMMENDATIONS_API_PIZZA_POST: '500ms' });
  assert.match(parseArgs(['f1', '--scn=SCN-02', '--draft', '--app-env=QUICKPIZZA_DB=x']).errors.join(), /làm chậm/);
  assert.match(parseArgs(['f1', '--scn=SCN-02', '--official', '--control=NFR-1', '--role=baseline', '--app-env=QUICKPIZZA_DELAY_X=1s']).errors.join(), /vai riêng/);
  assert.match(parseArgs(['f1', '--scn=SCN-02', '--official', '--vus=99']).errors.join(), /lạ/);
});

test('docker-compose.yml of the starter pins every image by digest; unpinned is detected', () => {
  const images = composeImages(fs.readFileSync(path.join(STARTER, 'docker-compose.yml'), 'utf8'));
  assert.deepEqual(Object.keys(images).sort(), ['app', 'db', 'k6']);
  for (const ref of Object.values(images)) assert.ok(isPinned(ref), ref);
  assert.equal(isPinned('grafana/k6:2.4.0'), false);
  assert.deepEqual(composeImages('services:\n  k6:\n    image: grafana/k6:latest\nvolumes:\n  x:\n    image: no\n'), { k6: 'grafana/k6:latest' });
});

test('docker stats lines of the stream mode (control characters, units)', () => {
  const s = parseStatsLine('\x1b[2J\x1b[H{"BlockIO":"0B / 0B","CPUPerc":"25.80%","Container":"x","MemPerc":"2.3%","MemUsage":"11.62MiB / 512MiB","Name":"qp-app","NetIO":"1kB / 2kB","PIDs":"9"}', 5);
  assert.deepEqual(s, { t: 5, name: 'qp-app', cpu_pct: 25.8, mem_mib: 11.62, mem_limit_mib: 512 });
  assert.equal(parseStatsLine('NAME CPU %'), null);
  assert.equal(mib('7.544GiB'), 7725.06);
  assert.equal(mib('900kB'), 0.88);
  const sum = summarizeStats([{ name: 'a', cpu_pct: 10, mem_mib: 5 }, { name: 'a', cpu_pct: 30, mem_mib: 7 }, { name: 'a', cpu_pct: 20, mem_mib: 6 }]);
  assert.deepEqual(sum.a, { samples: 3, cpu_pct: { min: 10, median: 20, max: 30 }, mem_mib_max: 7 });
});

test('run id, k6 exit codes', () => {
  assert.equal(runId(new Date('2026-12-23T10:15:00.123Z')), 'run-20261223T101500Z');
  assert.equal(exitMeaning(99), 'thresholds-have-failed');
  assert.equal(exitMeaning(107), 'script-exception');
  assert.match(exitMeaning(255), /k6-error/);
});

test('server histogram delta of one route (Prometheus text)', () => {
  const m = 'quickpizza_server_http_request_duration_seconds';
  const text = (n, s) => [
    `# TYPE ${m} histogram`,
    `${m}_bucket{method="POST",path="/api/pizza",status="200",le="0.1"} ${n - 1}`,
    `${m}_bucket{method="POST",path="/api/pizza",status="200",le="+Inf"} ${n}`,
    `${m}_sum{method="POST",path="/api/pizza",status="200"} ${s}`,
    `${m}_count{method="POST",path="/api/pizza",status="200"} ${n}`,
    `${m}_count{method="GET",path="/api/quotes",status="200"} 99`,
  ].join('\n');
  const d = histDelta(promHistogram(text(10, 0.5), m, '/api/pizza'), promHistogram(text(610, 39.5), m, '/api/pizza'));
  assert.deepEqual([d.count, d.sum_s, d.mean_ms, d.buckets['+Inf']], [600, 39, 65, 600]);
  assert.equal(histDelta({ count: 0, sum: 0, buckets: {} }, { count: 0, sum: 0, buckets: {} }).mean_ms, null);
});

const SUMMARY = (ok) => ({
  state: { testRunDurationMs: 30000 },
  metrics: {
    iterations: { type: 'counter', values: { count: 600 } },
    http_reqs: { type: 'counter', values: { count: 1801 } },
    'http_req_duration{journey:pizza}': { type: 'trend', contains: 'time', values: { 'p(95)': ok ? 109.23456 : 616 }, thresholds: { 'p(95)<300': { ok } } },
    'checks{journey:pizza}': { type: 'rate', values: { rate: 1 }, thresholds: { 'rate>0.99': { ok: true } } },
  },
});
const TRACE = { 'http_req_duration{journey:pizza} p(95)<300': 'NFR-1', 'checks{journey:pizza} rate>0.99': 'NFR-2' };

test('run record facts: measured value of each threshold, missing dropped_iterations = 0', () => {
  const k = extractK6(SUMMARY(true), TRACE);
  assert.deepEqual(k.counts, { iterations: 600, http_reqs: 1801, dropped_iterations: 0, vus_max: 0 });
  assert.deepEqual(k.thresholds.map((t) => [t.nfr, t.ok, t.value]), [['NFR-2', true, 1], ['NFR-1', true, 109.2346]]);
  assert.equal(measured({ metrics: {} }, 'dropped_iterations', 'count<1'), null);
  assert.equal(measured({ metrics: { dropped_iterations: { values: {} } } }, 'dropped_iterations', 'count<1'), 0);
});

test('outcome: a control run counts only when k6 exits 99 on the target NFR', () => {
  const red = extractK6(SUMMARY(false), TRACE).thresholds;
  const green = extractK6(SUMMARY(true), TRACE).thresholds;
  assert.equal(outcome({ exitCode: 0, thresholds: green }), 'thresholds-ok');
  assert.equal(outcome({ exitCode: 99, thresholds: red }), 'thresholds-failed');
  assert.equal(outcome({ exitCode: 99, thresholds: red, controlNfr: 'NFR-1' }), 'control-red-on-target');
  assert.equal(outcome({ exitCode: 99, thresholds: red, controlNfr: 'NFR-2' }), 'control-red-elsewhere');
  assert.equal(outcome({ exitCode: 0, thresholds: green, controlNfr: 'NFR-1' }), 'control-not-red');
  assert.equal(outcome({ exitCode: 107, thresholds: [], controlNfr: 'NFR-1' }), 'run-error');
  assert.equal(outcome({ exitCode: 255, thresholds: [] }), 'run-error');
});

const NFR = parseNfr(`${NFR_HEADER}
NFR-1,pizza,http_req_duration,p(95),<300,ms,load,giả định,yes
NFR-2,pizza,checks,rate,>99,%,*,giả định,yes
NFR-3,*,http_req_failed,rate,<1,%,*,giả định,no
`);
const SCN = parseScenarios(`${SCN_HEADER}
SCN-02,load,constant-arrival-rate,20,2m,10/50,NFR-1;NFR-2,baseline
`);
const rec = (id, role, ok, value) => ({ run_id: id, mode: 'official', role, scenario: { id: 'SCN-02' }, k6_exit_code: ok ? 0 : 99, outcome: 'x',
  thresholds: [{ key: 'http_req_duration{journey:pizza}', expr: 'p(95)<300', ok, value, nfr: 'NFR-1' }] });

test('SLO table: N/A without runs (never counted as passed)', () => {
  const rows = sloRows(NFR, SCN, []);
  assert.deepEqual(rows.map((r) => r.verdict), ['N/A', 'N/A', 'N/A (chưa duyệt)']);
  assert.doesNotMatch(sloMarkdown('f1', rows, []), /100 ?%|đạt [1-9]/);
});

test('SLO table: đạt needs ≥ 3 passing runs AND a red control run of the NFR; min / median / max', () => {
  const three = [rec('run-1', 'baseline', true, 100), rec('run-2', 'baseline', true, 120), rec('run-3', 'baseline', true, 110)];
  assert.equal(sloRows(NFR, SCN, three)[0].verdict, 'chưa đủ bằng chứng');
  const withControl = [...three, rec('run-4', 'control', false, 616)];
  const r = sloRows(NFR, SCN, withControl)[0];
  assert.deepEqual([r.verdict, r.baseline, r.control, r.official], ['đạt', '3 lần; 100 / 110 / 120', '1/1 đỏ', '-']);
  assert.equal(sloRows(NFR, SCN, [three[0], withControl[3]])[0].verdict, 'chưa đủ bằng chứng');
});

test('SLO table: failures in 1–2 runs are not concluded, in ≥ 3 runs the NFR fails', () => {
  const runs = [rec('run-1', 'baseline', false, 400), rec('run-2', 'baseline', true, 120), rec('run-3', 'baseline', true, 110), rec('run-4', 'control', false, 616)];
  assert.equal(sloRows(NFR, SCN, runs)[0].verdict, 'chưa kết luận');
  const bad = [rec('run-1', 'baseline', false, 400), rec('run-2', 'baseline', false, 420), rec('run-3', 'official', false, 410)];
  const row = sloRows(NFR, SCN, bad)[0];
  assert.equal(row.verdict, 'không đạt');
  assert.equal(row.official, '1 lần; 410 / 410 / 410');
});

test('check-target.mjs of the starter allows the two QuickPizza targets only', () => {
  const cfg = loadTargets(STARTER, {});
  assert.equal(isAllowed('http://qp-app:3333/api/pizza', cfg), true);
  assert.equal(isAllowed('http://localhost:3333/metrics', cfg), true);
  assert.equal(isAllowed('https://quickpizza.example.com/', cfg), false);
  assert.equal(isAllowed('http://127.0.0.1:5432/', cfg), false);
  assert.throws(() => loadTargets(STARTER, { QA_ALLOWED_TARGETS: 'qp-app' }), /sai dạng/);
});
