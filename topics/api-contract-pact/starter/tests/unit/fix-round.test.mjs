// Ways to a wrong outcome found by the topic review (FG-27 → FG-31) and the matching checker cases; written red first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkContract } from '../../scripts/check_contract.mjs';
import { evaluate, exitCode } from '../../scripts/lib/record.mjs';
import { afterConsumer, deployIssues } from '../../scripts/run_tests.mjs';
import { guardStates } from '../../scripts/lib/contract.mjs';
import { compare } from '../../scripts/compare_draft.mjs';
import { check as checkDocs } from '../../scripts/check_docs.mjs';
import { goodTree, tmpProject, copyFixtureFeature, CONSUMER_A_OK, PROVIDER_OK } from './helpers.mjs';

const part = (name, tests) => ({
  part: name, ran: true, exit: tests.some((t) => t.outcome === 'failed') ? 1 : 0,
  summary: { tests: tests.length, passed: tests.filter((t) => t.outcome === 'passed').length, failed: tests.filter((t) => t.outcome === 'failed').length, cancelled: 0, skipped: 0, todo: 0 },
  tests: tests.map((t) => ({ file: `tests/${name}/example/x.test.mjs`, nesting: 0, tc: t.name.match(/TC-\d{3}/g) ?? [], ...t })),
});
const ok = (name) => part(name, [{ name: 'TC-001 ok', outcome: 'passed' }]);
const rules = (res) => res.errors.map((e) => e.rule);

test('FG-27 a consumer test that is really red gives failed (1): its missing interaction is not a run error, provider is skipped', () => {
  const c = part('consumer', [{ name: 'TC-001 IA-01 owner', outcome: 'failed' }, { name: 'TC-002 IA-02 missing', outcome: 'passed' }]);
  const issues = ['petclinic-web-api-gateway.json: thiếu tương tác "a request for owner 1 details"'];
  const r = afterConsumer(c, issues);
  assert.deepEqual(r.runErrors, []);
  assert.match(r.skipped, /không publish/);
  const ev = evaluate({ parts: [c], runErrors: r.runErrors });
  assert.equal(ev.outcome, 'failed');
  assert.equal(exitCode(ev), 1);
  const lost = afterConsumer(c, ['không có file pact của cặp petclinic-web|api-gateway']);
  assert.deepEqual(lost.runErrors, [], 'every interaction of the pair red: no pact file, still a contract failure');
  const merged = afterConsumer(c, ['x.json: tương tác "old" không do consumer test nào của lần chạy khai báo (pact gộp từ lần trước?)']);
  assert.equal(merged.runErrors.length, 1, 'a merged pact stays a run error even when a consumer test is red');
  const green = afterConsumer(ok('consumer'), issues);
  assert.equal(green.runErrors.length, 1, 'every test green but an interaction missing: run error');
  assert.equal(green.skipped, null);
});

test('FG-28 can-i-deploy: every provider the run declared a pact for must have a matrix row verified by this run', () => {
  const since = Date.parse('2026-12-24T10:00:00Z');
  const row = { consumer: { name: 'petclinic-web', version: { number: 'v' } }, provider: { name: 'api-gateway', version: { number: '4.2.0@f33b7363' } }, verificationResult: { success: true, verifiedAt: '2026-12-24T10:05:00Z' } };
  const pv = { 'api-gateway': '4.2.0@f33b7363', 'visits-service': '4.2.0@a23330bd' };
  assert.deepEqual(deployIssues({ consumer: 'petclinic-web', declaredProviders: ['api-gateway'], rows: [row], since, providerVersions: pv }), []);
  const missing = deployIssues({ consumer: 'petclinic-web', declaredProviders: ['api-gateway', 'visits-service'], rows: [row], since, providerVersions: pv });
  assert.ok(missing.some((x) => x.includes('visits-service')), missing.join('\n'));
  const unpinned = deployIssues({ consumer: 'petclinic-web', declaredProviders: ['billing'], rows: [], since, providerVersions: pv });
  assert.ok(unpinned.some((x) => x.includes('billing')), unpinned.join('\n'));
  assert.equal(evaluate({ parts: [ok('consumer'), ok('provider')], runErrors: missing, deploy: [{ pacticipant: 'petclinic-web', version: 'v', deployable: true }] }).outcome, 'run-error');
});

test('FG-29 an error in a state handler is a run error (CDC-09), not a contract failure', async () => {
  const p = tmpProject({});
  const before = process.env.QA_PROPS_FILE;
  try {
    process.env.QA_PROPS_FILE = path.join(p.root, 'props.jsonl');
    const t = { name: 'TC-004 verify', diagnostic: () => {} };
    const h = guardStates(t, { 'owner exists': async () => { throw new Error('POST /visits -> 500'); }, fine: async () => 'ok', both: { setup: async () => 's', teardown: async () => { throw new Error('td'); } } });
    await assert.rejects(h['owner exists'](), /500/);
    assert.equal(await h.fine(), 'ok');
    assert.equal(await h.both.setup(), 's');
    await assert.rejects(h.both.teardown(), /td/);
    const rec = fs.readFileSync(process.env.QA_PROPS_FILE, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(rec.map((x) => [x.kind, x.value.state]), [['state_error', 'owner exists'], ['state_error', 'both']]);
  } finally {
    if (before === undefined) delete process.env.QA_PROPS_FILE; else process.env.QA_PROPS_FILE = before;
    p.cleanup();
  }
  const pr = part('provider', [{ name: 'TC-004 verify', outcome: 'failed', properties: { state_error: [{ state: 'owner exists', message: '500' }] } }]);
  const r = evaluate({ parts: [ok('consumer'), pr] });
  assert.equal(r.outcome, 'run-error');
  assert.ok(r.reasons.some((x) => x.includes('owner exists')), r.reasons.join('\n'));
});

test('FG-30 a provider test whose state handlers are not wrapped by guardStates() is an error (CC-12)', () => {
  assert.match(PROVIDER_OK, /stateHandlers: guardStates\(t, \{/);
  const p = goodTree({ 'tests/provider/example/gateway.verify.test.mjs': PROVIDER_OK.replace('stateHandlers: guardStates(t, {', 'stateHandlers: ({') });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-12'), JSON.stringify(checkContract(p.root).errors)); } finally { p.cleanup(); }
});

test('FG-31 CC-3 also catches equal() with a literal, a literal array, a spread variable and a bare variable', () => {
  const cases = [
    CONSUMER_A_OK.replace("firstName: like('George')", "firstName: equal('George')").replace('{ like, integer }', '{ like, integer, equal }'),
    CONSUMER_A_OK.replace("firstName: like('George')", "tags: ['vip']"),
    CONSUMER_A_OK.replace('const pact = new PactV3', "const FIXED = { lastName: 'Franklin' };\nconst pact = new PactV3").replace("firstName: like('George')", "firstName: like('George'), ...FIXED"),
    CONSUMER_A_OK.replace("firstName: like('George')", 'firstName: someName'),
  ];
  for (const src of cases) {
    const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': src });
    try { assert.ok(rules(checkContract(p.root)).includes('CC-3'), src.split('\n').find((l) => /tags|FIXED|equal\(|someName/.test(l))); } finally { p.cleanup(); }
  }
  const nc = CONSUMER_A_OK.replace("firstName: like('George')", "firstName: like(NC === 'NC-5' ? 'Georgina' : 'George'),\n        ...(NC === 'NC-3' ? { email: like('owner@example.org') } : {})");
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': nc });
  try { assert.deepEqual(checkContract(p.root).errors, [], 'inline NC hooks whose values are matchers are allowed'); } finally { p.cleanup(); }
});

test('compare_draft: without an official run the draft must have run all four parts (QA-05)', () => {
  const base = { run_id: 'run-1', mode: 'draft', outcome: 'passed', valid: true, tests: [{ part: 'consumer', name: 'TC-001 a', outcome: 'passed' }] };
  assert.match(compare({ ...base, parts: ['consumer'] }, null).join('\n'), /đủ bốn phần/);
  assert.match(compare(base, null).join('\n'), /đủ bốn phần/, 'a record without parts proves nothing');
  assert.deepEqual(compare({ ...base, parts: ['consumer', 'provider', 'negative', 'resilience'] }, null), []);
});

test('check_docs: viewpoint_id must point to viewpoint.csv; empty viewpoint_id with a viewpoint.csv is a warning (PM-09)', () => {
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    const csv = path.join(p.root, 'qa-runs/example/test-cases.csv');
    const text = fs.readFileSync(csv, 'utf8');
    assert.deepEqual(checkDocs(p.root).warns, [], 'the example maps every TC to a viewpoint');
    fs.writeFileSync(csv, text.replace('TC-001,VP-01,', 'TC-001,VP-99,').replace('TC-002,VP-02,', 'TC-002,,'));
    const r = checkDocs(p.root);
    assert.ok(r.errors.some((e) => e.startsWith('4 ') && e.includes('VP-99')), r.errors.join('\n'));
    assert.ok(r.warns.some((w) => w.includes('TC-002') && w.includes('viewpoint_id')), r.warns.join('\n'));
  } finally { p.cleanup(); }
});
