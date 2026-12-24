// Ways to a wrong outcome found by the first project made from this topic (FG-32, FG-33) and the checker, download and
// document cases of the same lesson round; written red first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { checkContract } from '../../scripts/check_contract.mjs';
import { recordTargets } from '../../scripts/run_tests.mjs';
import { fetchSources } from '../../scripts/fetch_sources.mjs';
import { check as checkDocs } from '../../scripts/check_docs.mjs';
import { goodTree, tmpProject, write, fakeFetch, CONSUMER_A_OK, RS_OK } from './helpers.mjs';

const rules = (res) => res.errors.map((e) => e.rule);

test('FG-32 record-deployment only for the providers the run has a pact for: a pinned provider without a pact is left out', () => {
  const declared = { 'petclinic-web': ['api-gateway'], 'api-gateway': ['visits-service'] };
  const pinned = ['api-gateway', 'visits-service', 'customers-service'];
  assert.deepEqual(recordTargets(declared, pinned), ['api-gateway', 'visits-service']);
  assert.deepEqual(recordTargets({ 'petclinic-web': ['api-gateway', 'api-gateway'] }, pinned), ['api-gateway'], 'once per provider');
  assert.deepEqual(recordTargets({ x: ['not-pinned'] }, pinned), [], 'a provider without a pinned version is reported elsewhere (deployIssues), never recorded');
});

test('FG-33 an interaction that declares no body and does not pin an empty body is an error (CC-13): Pact does not compare an undeclared body', () => {
  const noBody = CONSUMER_A_OK.replace("{ status: 200, body: { id: integer(1), firstName: like('George') } }", '{ status: 200 }');
  const p = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': noBody });
  try { assert.ok(rules(checkContract(p.root)).includes('CC-13'), JSON.stringify(checkContract(p.root).errors)); } finally { p.cleanup(); }
  const pinnedEmpty = CONSUMER_A_OK.replace("{ status: 200, body: { id: integer(1), firstName: like('George') } }", "{ status: 200, headers: { 'Content-Length': regex('^0$', '0') } }").replace('{ like, integer }', '{ like, integer, regex }');
  const q = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': pinnedEmpty });
  try { assert.deepEqual(checkContract(q.root).errors, []); } finally { q.cleanup(); }
  const noContent = CONSUMER_A_OK.replace("{ status: 200, body: { id: integer(1), firstName: like('George') } }", '{ status: 204 }');
  const r = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': noContent });
  try { assert.deepEqual(checkContract(r.root).errors, [], '204 has no body by definition'); } finally { r.cleanup(); }
  const hooked = noBody.replace('{ status: 200 }', "{ status: 200, ...(NC === 'NC-9' ? { body: like({ id: integer(1) }) } : {}) }");
  const h = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': hooked });
  try { assert.ok(!rules(checkContract(h.root)).includes('CC-13'), 'a body declared inside an NC hook counts as declared'); } finally { h.cleanup(); }
  const reasoned = noBody.replace('    .willRespondWith({ status: 200 })', '    // CC-13: JSON null body, Pact cannot pin it; the state handler checks it\n    .willRespondWith({ status: 200 })');
  const w = goodTree({ 'tests/consumer/example/owner.pact.test.mjs': reasoned });
  try {
    const res = checkContract(w.root);
    assert.deepEqual(res.errors, [], 'a reasoned exception is not an error');
    assert.ok(res.warns.some((x) => x.rule === 'CC-13'), 'it stays visible as a warning');
  } finally { w.cleanup(); }
});

test('check_contract: CC-7 follows a helper of the same file that calls xOfN(); a helper without it is still an error', () => {
  // The good RS fixture with its xOfN() call moved into a helper of the same file (no import text here: K25 reads it)
  const helper = RS_OK.replace("test('TC-009", "function rsCase(t, x) {\n  xOfN(t, x, 2, 'visits rỗng');\n  return { inconclusive: null };\n}\n\ntest('TC-009").replace("  xOfN(t, 2, 2, 'visits rỗng');\n});", '  rsCase(t, 2);\n});');
  assert.ok(helper.includes('rsCase(t, 2)') && helper.includes('function rsCase'), 'fixture shape changed');
  const p = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': helper });
  try { assert.ok(!rules(checkContract(p.root)).includes('CC-7'), JSON.stringify(checkContract(p.root).errors)); } finally { p.cleanup(); }
  const q = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': helper.replace("  xOfN(t, x, 2, 'visits rỗng');\n", '') });
  try { assert.ok(rules(checkContract(q.root)).includes('CC-7')); } finally { q.cleanup(); }
});

test('check_contract: CC-11 warns on test.skip and on skip in the options of test(...), not on a key skip of another object', () => {
  const key = RS_OK.replace("  xOfN(t, 2, 2, 'visits rỗng');\n", "  xOfN(t, 2, 2, 'visits rỗng');\n  const r = { skip: `không kết luận: breaker mở` };\n  if (!r) return;\n");
  const p = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': key });
  try { assert.deepEqual(checkContract(p.root).warns, []); } finally { p.cleanup(); }
  const opt = RS_OK.replace("test('TC-009 RS-2 slow visits', async", "test('TC-009 RS-2 slow visits', { skip: 'chưa có proxy' }, async");
  const q = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': opt });
  try { assert.ok(checkContract(q.root).warns.some((w) => w.rule === 'CC-11'), 'skip option of test()'); } finally { q.cleanup(); }
  const dot = RS_OK.replace("test('TC-009", "test.skip('TC-009");
  const r = goodTree({ 'tests/resilience/example/visits.rs.test.mjs': dot });
  try { assert.ok(checkContract(r.root).warns.some((w) => w.rule === 'CC-11'), 'test.skip'); } finally { r.cleanup(); }
});

const sourcesProject = (good) => {
  const sha = crypto.createHash('sha256').update(good).digest('hex');
  return { sha, p: tmpProject({ 'sut/sources.json': JSON.stringify({ files: [{ path: 'vendor/client.js', url: 'http://127.0.0.1:1/client.js', sha256: sha }] }) }) };
};

test('fetch_sources: a SHA-256 mismatch prints both values in full (two values that differ after 12 characters must not look equal)', async () => {
  const good = Buffer.from('export const request = 1;\n');
  const { sha, p } = sourcesProject(good);
  try {
    const bad = await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: fakeFetch([['GET', '/client.js', () => ({ body: 'tampered' })]]) });
    const got = crypto.createHash('sha256').update('tampered').digest('hex');
    assert.ok(bad.problems[0].includes(got) && bad.problems[0].includes(sha), bad.problems[0]);
    write(p.root, 'sut/downloads/vendor/client.js', 'edited');
    const chk = await fetchSources(p.root, { check: true });
    assert.ok(chk.problems[0].includes(crypto.createHash('sha256').update('edited').digest('hex')) && chk.problems[0].includes(sha), chk.problems[0]);
  } finally { p.cleanup(); }
});

test('fetch_sources: 5xx, 429 and network errors are retried with a pause; other 4xx and a SHA-256 mismatch are not', async () => {
  const good = Buffer.from('export const request = 1;\n');
  const { p } = sourcesProject(good);
  try {
    let n = 0;
    const flaky = fakeFetch([['GET', '/client.js', () => (++n < 3 ? { status: 503, body: 'busy' } : { body: good.toString() })]]);
    const r = await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: flaky });
    assert.equal(r.ok, true, r.problems.join('\n'));
    assert.equal(flaky.calls.length, 3);
    fs.rmSync(path.join(p.root, 'sut/downloads'), { recursive: true, force: true });
    let m = 0;
    const net = async (url, init) => { if (++m === 1) throw new TypeError('fetch failed'); return fakeFetch([['GET', '/client.js', () => ({ body: good.toString() })]])(url, init); };
    assert.equal((await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: net })).ok, true);
    assert.equal(m, 2);
    fs.rmSync(path.join(p.root, 'sut/downloads'), { recursive: true, force: true });
    let k = 0;
    const limited = fakeFetch([['GET', '/client.js', () => (++k < 2 ? { status: 429, body: 'slow down' } : { body: good.toString() })]]);
    assert.equal((await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: limited })).ok, true, '429 is retried (seen on the raw file host)');
    assert.equal(limited.calls.length, 2);
    fs.rmSync(path.join(p.root, 'sut/downloads'), { recursive: true, force: true });
    const gone = fakeFetch([['GET', '/client.js', () => ({ status: 404, body: 'no' })]]);
    assert.equal((await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: gone })).ok, false);
    assert.equal(gone.calls.length, 1, '4xx is not retried');
    const tampered = fakeFetch([['GET', '/client.js', () => ({ body: 'tampered' })]]);
    assert.equal((await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: tampered })).ok, false);
    assert.equal(tampered.calls.length, 1, 'a wrong SHA-256 is not retried');
    const down = fakeFetch([['GET', '/client.js', () => ({ status: 503, body: 'busy' })]]);
    const d = await fetchSources(p.root, { retryDelayMs: 0, fetchImpl: down });
    assert.equal(down.calls.length, 3, 'three attempts in all');
    assert.match(d.problems[0], /HTTP 503.*3 lần/);
  } finally { p.cleanup(); }
});

test('check_docs: the opening is measured (12): README.md over 85 words is an error, over 80 a warning; docs/ over 85 a warning; docs/qa-kit/ skipped', () => {
  const words = (n) => Array.from({ length: n }, (_, i) => `từ${i}`).join(' ');
  // opening of n words as wc -w counts them: sentence (n - 11 words) + three labels (11 words)
  const doc = (n) => `# Tiêu đề\n\n${words(n - 11)}.\n\n- **Phạm vi**: a\n- **Trạng thái**: b\n- **Nguồn**: c\n\n## Mục\n\n${words(200)}\n`;
  const p = tmpProject({ 'README.md': doc(90), 'docs/report.md': doc(108), 'docs/plan.md': doc(83), 'docs/qa-kit/rules-core.md': doc(120) });
  try {
    const r = checkDocs(p.root);
    assert.ok(r.errors.some((e) => e.startsWith('12 README.md') && /90 từ/.test(e)), r.errors.join('\n'));
    assert.ok(r.warns.some((w) => w.startsWith('12 docs/report.md') && /108 từ/.test(w)), r.warns.join('\n'));
    assert.ok(![...r.errors, ...r.warns].some((x) => x.includes('docs/plan.md') || x.includes('docs/qa-kit/')), [...r.errors, ...r.warns].join('\n'));
  } finally { p.cleanup(); }
  const q = tmpProject({ 'README.md': doc(83) });
  try {
    const r = checkDocs(q.root);
    assert.deepEqual(r.errors, []);
    assert.ok(r.warns.some((w) => w.startsWith('12 README.md') && /83 từ/.test(w)), r.warns.join('\n'));
  } finally { q.cleanup(); }
});
