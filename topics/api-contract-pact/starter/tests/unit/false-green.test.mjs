// "False green" list of the contract topic as red tests (FG-nn): each way a run could report a pass it did not earn
// must turn into another outcome or a checker error. Written before the code they test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkContract } from '../../scripts/check_contract.mjs';
import { evaluate, exitCode } from '../../scripts/lib/record.mjs';
import { filled, gateIssues } from '../../scripts/lib/gates.mjs';
import { isFresh, verifiedThisRun } from '../../scripts/lib/broker.mjs';
import { leftoverIssues, withToxic } from '../../scripts/lib/toxi.mjs';
import { routeVerdict, breakerDelta, rsPrecondition } from '../../scripts/lib/eureka.mjs';
import { newPactDir, pactIssues } from '../../scripts/lib/pactfiles.mjs';
import { parseReport, scrubEnv } from '../../scripts/lib/nodetest.mjs';
import { ncVerdict } from '../../scripts/lib/nc.mjs';
import { officialIssues } from '../../scripts/run_tests.mjs';
import { goodTree, tmpProject, write, copyFixtureFeature, CONSUMER_A_OK, PROVIDER_OK } from './helpers.mjs';

const part = (name, tests, extra = {}) => ({
  part: name, ran: true, exit: tests.some((t) => t.outcome === 'failed') ? 1 : 0,
  summary: { tests: tests.length, passed: tests.filter((t) => t.outcome === 'passed').length, failed: tests.filter((t) => t.outcome === 'failed').length, cancelled: 0, skipped: tests.filter((t) => t.outcome === 'skipped').length, todo: tests.filter((t) => t.outcome === 'todo').length },
  tests: tests.map((t) => ({ file: `tests/${name}/example/x.test.mjs`, nesting: 0, tc: (t.name.match(/TC-\d{3}/g) ?? []), ...t })),
  ...extra,
});
const ok = (name, n = 1) => part(name, Array.from({ length: n }, (_, i) => ({ name: `TC-00${i + 1} ok`, outcome: 'passed' })));
const rules = (res) => res.errors.map((e) => e.rule);

test('FG-00 baseline: a clean run passes with exit 0', () => {
  const r = evaluate({ parts: [ok('consumer'), ok('provider')], deploy: [{ pacticipant: 'petclinic-web', version: 'v', deployable: true }] });
  assert.equal(r.outcome, 'passed');
  assert.equal(exitCode(r), 0);
});

test('FG-01 consumer test of pair A that does not import the downloaded client.js is an error (CC-1)', () => {
  const src = CONSUMER_A_OK.replace(/^import \{ request \} from .*\n/m, 'const request = async (u) => (await fetch(u)).json();\n');
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': src });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-1')); } finally { p.cleanup(); }
});

test('FG-02 consumer test importing a local copy of client.js is an error (CC-1)', () => {
  const src = CONSUMER_A_OK.replace(/'[./]*sut\/downloads\/vendor\/client\.js'/, "'./client.js'");
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': src, 'tests/consumer/example/client.js': 'export const request = 1;\n' });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-1')); } finally { p.cleanup(); }
});

test('FG-03 old pacts merged: a pact folder of the run that already exists stops the run', () => {
  const p = tmpProject({ 'test-results/pacts/run-1/petclinic-web-api-gateway.json': '{}' });
  try { assert.throws(() => newPactDir(p.root, 'run-1'), /đã có/); } finally { p.cleanup(); }
});

test('FG-03b a pact holding an interaction the consumer tests do not declare is a run error (merged pact)', () => {
  const p = tmpProject({});
  try {
    const dir = path.join(p.root, 'pacts');
    write(dir, 'petclinic-web-api-gateway.json', JSON.stringify({ consumer: { name: 'petclinic-web' }, provider: { name: 'api-gateway' }, interactions: [{ description: 'a request for owner 1' }, { description: 'an interaction of an older run' }] }));
    const issues = pactIssues(dir, { startedAt: Date.now() - 60000, declared: { 'petclinic-web|api-gateway': ['a request for owner 1'] } });
    assert.ok(issues.some((x) => x.includes('an interaction of an older run')), issues.join('\n'));
    const r = evaluate({ parts: [ok('consumer')], runErrors: issues });
    assert.equal(r.outcome, 'run-error');
    assert.equal(exitCode(r), 3);
  } finally { p.cleanup(); }
});

test('FG-03c a pact file older than the run start is a run error; a missing pair too', () => {
  const p = tmpProject({});
  try {
    const dir = path.join(p.root, 'pacts');
    const f = write(dir, 'petclinic-web-api-gateway.json', JSON.stringify({ consumer: { name: 'petclinic-web' }, provider: { name: 'api-gateway' }, interactions: [{ description: 'a' }] }));
    fs.utimesSync(f, new Date(Date.now() - 3600000), new Date(Date.now() - 3600000));
    const issues = pactIssues(dir, { startedAt: Date.now() - 60000, declared: { 'petclinic-web|api-gateway': ['a'], 'api-gateway|visits-service': ['b'] } });
    assert.ok(issues.some((x) => /cũ hơn/.test(x)), issues.join('\n'));
    assert.ok(issues.some((x) => x.includes('api-gateway|visits-service')), issues.join('\n'));
  } finally { p.cleanup(); }
});

test('FG-04 a bare `latest` consumer version selector is an error (CC-5)', () => {
  for (const sel of ['[{ latest: true }]', "[{ consumer: 'petclinic-web', latest: true }]"]) {
    const p = goodTree({ 'tests/provider/example/gateway.verify.test.mjs': PROVIDER_OK.replace(/\[\{ branch: process\.env\.QA_CONSUMER_BRANCH, latest: true \}\]/, sel) });
    try { assert.ok(rules(checkContract(p.root)).includes('CC-5'), sel); } finally { p.cleanup(); }
  }
});

test('FG-05 a provider state without a handler of the same name in the provider test is an error (CC-4)', () => {
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': CONSUMER_A_OK.replace("given('owner 1 exists')", "given('owner 1 exists with a visit')") });
  try {
    const res = checkContract(p.root);
    assert.ok(res.errors.some((e) => e.rule === 'CC-4' && e.msg.includes('owner 1 exists with a visit')), JSON.stringify(res.errors));
  } finally { p.cleanup(); }
});

test('FG-06 a toxic left behind makes the run invalid-env; withToxic removes it even when the case throws', async () => {
  const issues = leftoverIssues({ visits: { name: 'visits', enabled: true, toxics: [{ name: 'rs', type: 'latency' }] }, customers: { name: 'customers', enabled: false, toxics: [] } });
  assert.equal(issues.length, 2, issues.join('\n'));
  const r = evaluate({ parts: [ok('resilience')], envIssues: issues });
  assert.equal(r.outcome, 'invalid-env');
  assert.equal(exitCode(r), 3);
  const log = [];
  const client = {
    addToxic: async (p, t) => log.push(`add ${p} ${t.name}`),
    setEnabled: async (p, on) => log.push(`enabled ${p} ${on}`),
    clean: async (p) => log.push(`clean ${p}`),
  };
  await assert.rejects(withToxic(client, 'visits', { name: 'rs', type: 'latency', attributes: { latency: 12000 } }, async () => { throw new Error('case failed'); }), /case failed/);
  assert.deepEqual(log, ['add visits rs', 'clean visits']);
  log.length = 0;
  await assert.rejects(withToxic(client, 'visits', { disable: true }, async () => { throw new Error('x'); }));
  assert.deepEqual(log, ['enabled visits false', 'clean visits']);
});

test('FG-07 resilience results without proof that the proxy is on the route are invalid-env', () => {
  const v = routeVerdict({
    instances: [{ app: 'VISITS-SERVICE', host: '172.21.0.9', status: 'UP' }],
    probe: { status: 200, visits: 4, ms: 40 }, minMs: 800,
  });
  assert.equal(v.onRoute, false);
  assert.ok(v.problems.length >= 2, v.problems.join('\n'));
  const both = routeVerdict({
    instances: [{ app: 'VISITS-SERVICE', host: 'toxiproxy', status: 'UP' }, { app: 'VISITS-SERVICE', host: '172.21.0.9', status: 'UP' }],
    probe: { status: 200, visits: 4, ms: 900 }, minMs: 800,
  });
  assert.equal(both.onRoute, false, 'a second UP instance outside the proxy can take the call');
  const good = routeVerdict({ instances: [{ app: 'VISITS-SERVICE', host: 'toxiproxy', status: 'UP' }, { app: 'VISITS-SERVICE', host: '172.21.0.9', status: 'DOWN' }], probe: { status: 200, visits: 4, ms: 850 }, minMs: 800 });
  assert.equal(good.onRoute, true, good.problems.join('\n'));
  const r = evaluate({ parts: [ok('resilience', 3)], envIssues: v.problems });
  assert.equal(r.outcome, 'invalid-env');
});

test('FG-08 circuit breaker counters carried over: an open breaker before a case makes it inconclusive; x/N uses deltas', () => {
  const d = breakerDelta({ state: 'CLOSED', bufferedCalls: 16, failedCalls: 5, notPermittedCalls: 0 }, { state: 'CLOSED', bufferedCalls: 18, failedCalls: 7, notPermittedCalls: 0 });
  assert.deepEqual(d, { calls: 2, failed: 2, notPermitted: 0 });
  assert.equal(rsPrecondition({ state: 'OPEN', bufferedCalls: 100, failedCalls: 89, notPermittedCalls: 16 }).ok, false);
  assert.equal(rsPrecondition({ state: 'HALF_OPEN' }).ok, false);
  assert.equal(rsPrecondition(null).ok, true, 'no breaker yet (no call so far) is a clean start');
  assert.equal(rsPrecondition({ state: 'CLOSED', bufferedCalls: 3, failedCalls: 0, notPermittedCalls: 0 }).ok, true);
  const r = evaluate({ parts: [part('resilience', [{ name: 'TC-009 RS-2', outcome: 'todo' }])] });
  assert.equal(r.outcome, 'incomplete');
  assert.equal(exitCode(r), 1);
});

test('FG-09 can-i-deploy passing on a verification inherited from another run is a run error', () => {
  const since = Date.parse('2026-12-24T10:00:00Z');
  const rows = [{ consumer: { name: 'petclinic-web', version: { number: 'abc' } }, provider: { name: 'api-gateway', version: { number: '4.2.0@f33b7363' } }, verificationResult: { success: true, verifiedAt: '2026-12-24T09:00:00Z' } }];
  const v = verifiedThisRun(rows, { since, providerVersions: { 'api-gateway': '4.2.0@f33b7363' } });
  assert.equal(v.ok, false);
  const fresh = verifiedThisRun([{ ...rows[0], verificationResult: { success: true, verifiedAt: '2026-12-24T10:05:00Z' } }], { since, providerVersions: { 'api-gateway': '4.2.0@f33b7363' } });
  assert.equal(fresh.ok, true, fresh.problems.join('\n'));
  const none = verifiedThisRun([{ ...rows[0], verificationResult: null }], { since, providerVersions: { 'api-gateway': '4.2.0@f33b7363' } });
  assert.equal(none.ok, false);
  const r = evaluate({ parts: [ok('consumer'), ok('provider')], runErrors: v.problems, deploy: [{ pacticipant: 'petclinic-web', version: 'abc', deployable: true }] });
  assert.equal(r.outcome, 'run-error');
});

test('FG-10 zero tests collected is a run error (a glob that matches nothing exits 0)', () => {
  const r = evaluate({ parts: [{ part: 'consumer', ran: true, exit: 0, summary: { tests: 0, passed: 0, failed: 0, cancelled: 0, skipped: 0, todo: 0 }, tests: [] }] });
  assert.equal(r.outcome, 'run-error');
  const empty = parseReport('');
  assert.equal(empty.summary, null);
  const r2 = evaluate({ parts: [{ part: 'consumer', ran: true, exit: 0, ...empty }] });
  assert.equal(r2.outcome, 'run-error');
  const mismatch = evaluate({ parts: [{ ...ok('consumer', 2), summary: { tests: 3, passed: 3, failed: 0, cancelled: 0, skipped: 0, todo: 0 } }] });
  assert.equal(mismatch.outcome, 'run-error', 'collected 3, recorded 2');
});

test('FG-11 a gate label saying "chưa duyệt" (or any negation, a future date, a placeholder) does not open the official run', () => {
  assert.equal(filled('- **Chốt HITL #1**: 2026-12-20, chưa duyệt', '2026-12-24'), false);
  assert.equal(filled('- **Chốt HITL #1**: chưa duyệt', '2026-12-24'), false);
  assert.equal(filled('- **Chốt HITL #1**: 2026-12-30, trưởng nhóm QA', '2026-12-24'), false);
  assert.equal(filled('- **Chốt HITL #1**: <ngày, người duyệt>', '2026-12-24'), false);
  assert.equal(filled('- **Chốt HITL #1**: 2026-12-20, trưởng nhóm QA', '2026-12-24'), true);
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    assert.equal(gateIssues(p.root, 'example', '2026-12-24').length, 3);
  } finally { p.cleanup(); }
});

test('FG-12 an NC hook variable left in the environment never reaches the normal parts', () => {
  const env = scrubEnv({ PATH: 'x', QA_NC: 'NC-1', QA_NC_EXTRA: '1', QA_PACT_URLS: 'f.json', QA_PACT_DIR: 'keep' });
  assert.equal(env.QA_NC, undefined);
  assert.equal(env.QA_NC_EXTRA, undefined);
  assert.equal(env.QA_PACT_URLS, undefined);
  assert.equal(env.PATH, 'x');
});

test('FG-13 a negative control that stays green (child exit 0, or red at another place) is not red', () => {
  assert.equal(ncVerdict({ code: 0, output: 'ok' }, { mustInclude: ['missing the following keys: email'] }).red, false);
  assert.equal(ncVerdict({ code: 1, output: 'Error: connect ECONNREFUSED' }, { mustInclude: ['missing the following keys: email'] }).red, false, 'red for another reason');
  assert.equal(ncVerdict({ code: 1, output: 'There were 2 pact failures\n$ -> Actual map is missing the following keys: email' }, { mustInclude: ['missing the following keys: email'], failures: 1 }).red, false, 'red at two interactions');
  const v = ncVerdict({ code: 1, output: 'There were 1 pact failures\n1.1) has a matching body\n$ -> Actual map is missing the following keys: email' }, { mustInclude: ['missing the following keys: email'], failures: 1 });
  assert.equal(v.red, true, v.problems.join('\n'));
  const r = evaluate({ parts: [part('negative', [{ name: 'TC-007 NC-3', outcome: 'failed' }])] });
  assert.equal(r.outcome, 'failed');
});

test('FG-14 a test without a TC id (also a test file that fails to load) is a run error', () => {
  const r = evaluate({ parts: [part('consumer', [{ name: 'tests\\consumer\\example\\owner.pact.test.mjs', outcome: 'failed' }])] });
  assert.equal(r.outcome, 'run-error');
});

test('FG-15 exit code of node --test inconsistent with the results is a run error; cancelled tests too', () => {
  const p1 = { ...ok('consumer'), exit: 1 };
  assert.equal(evaluate({ parts: [p1] }).outcome, 'run-error');
  const p2 = part('consumer', [{ name: 'TC-001 x', outcome: 'failed' }]);
  assert.equal(evaluate({ parts: [{ ...p2, exit: 0 }] }).outcome, 'run-error');
  const p3 = { ...ok('consumer'), summary: { ...ok('consumer').summary, cancelled: 1 } };
  assert.equal(evaluate({ parts: [p3] }).outcome, 'run-error');
});

test('FG-16 skipped or todo tests are never a pass', () => {
  const r = evaluate({ parts: [part('consumer', [{ name: 'TC-001 a', outcome: 'passed' }, { name: 'TC-002 b', outcome: 'skipped' }])] });
  assert.equal(r.outcome, 'incomplete');
  assert.equal(exitCode(r), 1);
});

test('FG-17 can-i-deploy saying no for the consumer version of the run is a failed run', () => {
  const r = evaluate({ parts: [ok('consumer'), ok('provider')], deploy: [{ pacticipant: 'petclinic-web', version: 'abc', deployable: false, reason: 'no verified pact' }] });
  assert.equal(r.outcome, 'failed');
  assert.ok(r.reasons.some((x) => x.includes('can-i-deploy')));
});

test('FG-18 official run: consumer version must be the commit SHA of a clean tree', () => {
  assert.deepEqual(officialIssues({ head: 'a'.repeat(40), dirty: [], consumerVersion: 'a'.repeat(40) }), []);
  assert.ok(officialIssues({ head: 'a'.repeat(40), dirty: ['tests/x.mjs'], consumerVersion: 'a'.repeat(40) }).length > 0);
  assert.ok(officialIssues({ head: 'a'.repeat(40), dirty: [], consumerVersion: '1.0.0' }).length > 0);
  assert.ok(officialIssues({ head: null, dirty: [], consumerVersion: null }).length > 0);
});

test('FG-19 official run on a broker that already holds pacticipants is invalid-env (not a fresh broker)', () => {
  assert.equal(isFresh({ _embedded: { pacticipants: [] } }), true);
  assert.equal(isFresh({ _embedded: { pacticipants: [{ name: 'petclinic-web' }] } }), false);
  assert.equal(isFresh({}), false, 'an answer without the list proves nothing');
});

test('FG-20 a consumer test that writes the pact file itself, or sets its own pact dir, is an error (CC-2)', () => {
  const own = CONSUMER_A_OK.replace('dir: pactDir()', "dir: 'pacts'");
  const writes = CONSUMER_A_OK.replace("import { test } from 'node:test';", "import { test } from 'node:test';\nimport fs from 'node:fs';");
  for (const src of [own, writes]) {
    const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': src });
    try { assert.ok(rules(checkContract(p.root)).includes('CC-2')); } finally { p.cleanup(); }
  }
});

test('FG-21 a hard-coded response value outside a matcher is an error (CC-3)', () => {
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': CONSUMER_A_OK.replace("firstName: like('George')", "firstName: 'George'") });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-3')); } finally { p.cleanup(); }
});

test('FG-22 a pair B interaction without a Java file:line comment is an error (CC-8)', async () => {
  const { CONSUMER_B_OK } = await import('./helpers.mjs');
  const p = goodTree({ 'tests/consumer/example/visits.pact.test.mjs': CONSUMER_B_OK.replace(/ *\/\/ VisitsServiceClient\.java:45.*\n/, '') });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-8')); } finally { p.cleanup(); }
});

test('FG-23 a resilience test that does not report x/N is an error (CC-7)', async () => {
  const { RS_OK } = await import('./helpers.mjs');
  const p = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': RS_OK.replace("xOfN(t, 2, 2, 'visits rỗng');", 'assert.ok(true);') });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-7')); } finally { p.cleanup(); }
});

test('FG-24 a negative test that writes into the downloaded sources is an error (CC-6)', async () => {
  const { NC_OK } = await import('./helpers.mjs');
  const bad = NC_OK.replace("negativeControl(t, { case: 'NC-1', red: true, where: 'x' });", "fs.writeFileSync('sut/downloads/vendor/client.js', 'x');\n  negativeControl(t, { case: 'NC-1', red: true, where: 'x' });");
  const p = goodTree({ 'tests/negative/example/cases.nc.test.mjs': bad });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-6')); } finally { p.cleanup(); }
});

test('FG-25 a negative test that does not record its control is an error (CC-10)', async () => {
  const { NC_OK } = await import('./helpers.mjs');
  const p = goodTree({ 'tests/negative/example/cases.nc.test.mjs': NC_OK.replace(/negativeControl\(t, [^\n]*\n/, 'assert.ok(true);\n') });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-10')); } finally { p.cleanup(); }
});

test('FG-26 a good tree has no checker error', () => {
  const p = goodTree();
  try { assert.deepEqual(checkContract(p.root).errors, []); } finally { p.cleanup(); }
});
