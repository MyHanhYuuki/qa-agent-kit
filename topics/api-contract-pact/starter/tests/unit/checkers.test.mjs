// Checkers: check_contract (rules not covered by the false-green list), check_target, check_docs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkContract, declaredInteractions } from '../../scripts/check_contract.mjs';
import { loadTargets, isAllowed, assertAllowed } from '../../scripts/check_target.mjs';
import { check as checkDocs, TC_HEADER } from '../../scripts/check_docs.mjs';
import { goodTree, tmpProject, write, copyFixtureFeature, CONSUMER_A_OK, CONSUMER_B_OK } from './helpers.mjs';

const rules = (res) => res.errors.map((e) => e.rule);

test('check_contract: a consumer test without the pair marker is an error (CC-0)', () => {
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': CONSUMER_A_OK.replace('// pair: A\n', '') });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-0')); } finally { p.cleanup(); }
});

test('check_contract: a test name without TC id is an error (CC-9); .only is an error (CC-11)', () => {
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': CONSUMER_A_OK.replace("test('TC-001 owner details'", "test.only('owner details'") });
  try {
    const r = rules(checkContract(p.root));
    assert.ok(r.includes('CC-9'));
    assert.ok(r.includes('CC-11'));
  } finally { p.cleanup(); }
});

test('check_contract: a Java line beyond the downloaded file is an error (CC-8)', () => {
  const p = goodTree({ 'sut/downloads/java/VisitsServiceClient.java': 'line\n'.repeat(10) });
  try {
    const r = checkContract(p.root);
    assert.ok(r.errors.some((e) => e.rule === 'CC-8' && /45/.test(e.msg)), JSON.stringify(r.errors));
  } finally { p.cleanup(); }
});

test('check_contract: matcher examples are not hard-coded values; headers need a matcher', () => {
  const nested = CONSUMER_A_OK.replace("{ id: integer(1), firstName: like('George') }", "{ id: integer(1), pets: eachLike({ name: 'Leo', visits: [] }) }").replace('{ like, integer }', '{ like, integer, eachLike }');
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': nested });
  try { assert.deepEqual(checkContract(p.root).errors, []); } finally { p.cleanup(); }
  const hdr = CONSUMER_A_OK.replace('{ status: 200, body:', "{ status: 200, headers: { 'Content-Type': 'application/json' }, body:");
  const q = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': hdr });
  try { assert.ok(rules(checkContract(q.root)).includes('CC-3')); } finally { q.cleanup(); }
});

test('check_contract: declared interactions per pair', () => {
  const p = goodTree();
  try {
    assert.deepEqual(declaredInteractions(p.root), { 'petclinic-web|api-gateway': ['a request for owner 1'], 'api-gateway|visits-service': ['a request for visits'] });
  } finally { p.cleanup(); }
});

test('check_contract: a state handler of pair B is looked up in the provider test of visits-service, not of the gateway', () => {
  const p = goodTree({ 'tests/consumer/example/visits.pact.test.mjs': CONSUMER_B_OK.replace("given('pets 7 and 8 have visits')", "given('owner 1 exists')") });
  try { assert.ok(checkContract(p.root).errors.some((e) => e.rule === 'CC-4' && e.msg.includes('visits-service'))); } finally { p.cleanup(); }
});

test('check_target: only loopback targets are accepted in qa-targets.json; others are refused', () => {
  const p = tmpProject({ 'qa-targets.json': JSON.stringify({ targets: [{ origin: 'http://127.0.0.1:8080' }], loopbackAliases: true }) });
  try {
    const cfg = loadTargets(p.root, {});
    assert.equal(isAllowed('http://127.0.0.1:8080/api/gateway/owners/1', cfg), true);
    assert.equal(isAllowed('http://localhost:8080/x', cfg), true);
    assert.equal(isAllowed('http://127.0.0.1:8081/x', cfg), false);
    assert.equal(isAllowed('http://10.0.0.5:8080/x', cfg), false);
    assert.throws(() => assertAllowed('http://10.0.0.5:8080/x', cfg), /ngoài danh sách/);
    write(p.root, 'qa-targets.json', JSON.stringify({ targets: [{ origin: 'http://10.0.0.5:8080' }] }));
    assert.throws(() => loadTargets(p.root, {}), /127\.0\.0\.1/);
    write(p.root, 'qa-targets.json', JSON.stringify({ targets: [{ origin: 'not a url' }] }));
    assert.throws(() => loadTargets(p.root, {}), /sai dạng/);
  } finally { p.cleanup(); }
});

test('check_docs: the example feature is clean; header, ids, links, privacy and gates of an official run are checked', () => {
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    let r = checkDocs(p.root);
    assert.deepEqual(r.errors, []);
    const csv = path.join(p.root, 'qa-runs/example/test-cases.csv');
    const text = fs.readFileSync(csv, 'utf8');
    assert.equal(text.split('\n')[0], TC_HEADER.join(','));
    fs.writeFileSync(csv, text.replace('TC-002,', 'TC-001,').replace(',consumer,B,', ',contract,B,').replace('AC-3,consumer', 'AC-9,consumer'));
    // Broken data built from pieces so the kit checker never reads a real-looking address or machine path in this file
    const mail = ['a', 'company.io'].join('@');
    const machine = ['C:', 'Users', 'someone', 'x'].join('\\');
    write(p.root, 'qa-runs/example/notes.md', `# n\n\n[x](missing.md) ${mail} ${machine}\r\n`);
    write(p.root, 'qa-runs/example/run-results/run-20261224T000000Z.json', JSON.stringify({ mode: 'draft', password: 'x' }));
    r = checkDocs(p.root);
    const codes = r.errors.map((e) => e.split(' ')[0]);
    for (const c of ['1', '2', '4', '6', '7', '8']) assert.ok(codes.includes(c), `check ${c} missing: ${r.errors.join('\n')}`);
  } finally { p.cleanup(); }
});

test('check_docs: review verdict must be one of the three', () => {
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    write(p.root, 'qa-runs/example/reviews/review-intake.md', '# r\n\n- **Kết luận**: Đạt có điều kiện\n');
    assert.ok(checkDocs(p.root).errors.some((e) => e.startsWith('9 ')));
  } finally { p.cleanup(); }
});
