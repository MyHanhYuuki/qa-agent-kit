// Broker, Toxiproxy, Eureka, sources and Docker helpers against fakes; repro input checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { brokerClient, providerVersion } from '../../scripts/lib/broker.mjs';
import { loadTargets, assertAllowed } from '../../scripts/check_target.mjs';
import { toxiClient } from '../../scripts/lib/toxi.mjs';
import { eurekaInstances } from '../../scripts/lib/eureka.mjs';
import { composeServices, verifyContainers } from '../../scripts/lib/docker.mjs';
import { fetchSources } from '../../scripts/fetch_sources.mjs';
import { main as reproMain, redact, stepIssues } from '../../scripts/repro.mjs';
import { tmpProject, write, fakeFetch, copyFixtureFeature, STARTER } from './helpers.mjs';

test('providerVersion: tag of the image + 8 characters of its digest', () => {
  assert.equal(providerVersion('springcommunity/spring-petclinic-api-gateway@sha256:f33b7363c66538ef9bea970c42a2464fcf410bdccc315fa5f42911402421fc8a'), '4.2.0@f33b7363');
});

test('broker client: publish sends the pact content base64 with branch and version; can-i-deploy reads the summary', async () => {
  const f = fakeFetch([
    ['POST', '/contracts/publish', () => ({ status: 200, body: { notices: [] } })],
    ['GET', /\/can-i-deploy\?pacticipant=petclinic-web&version=abc&environment=production/, () => ({ body: { summary: { deployable: false, reason: 'no verification' }, matrix: [] } })],
  ]);
  const b = brokerClient('http://127.0.0.1:9292', f);
  await b.publish({ pacticipant: 'petclinic-web', version: 'abc', branch: 'main', pacts: [{ consumer: 'petclinic-web', provider: 'api-gateway', content: '{"a":1}' }] });
  const body = JSON.parse(f.calls[0].body);
  assert.equal(body.pacticipantVersionNumber, 'abc');
  assert.equal(body.branch, 'main');
  assert.equal(Buffer.from(body.contracts[0].content, 'base64').toString(), '{"a":1}');
  const c = await b.canIDeploy({ pacticipant: 'petclinic-web', version: 'abc', environment: 'production' });
  assert.equal(c.deployable, false);
  assert.equal(c.reason, 'no verification');
});

test('broker client: an HTTP error is thrown with status, never ignored', async () => {
  const b = brokerClient('http://127.0.0.1:9292', fakeFetch([]));
  await assert.rejects(b.publish({ pacticipant: 'x', version: '1', branch: 'b', pacts: [] }), /404/);
});

test('broker client: a URL outside qa-targets is refused before any request', async () => {
  const f = fakeFetch([]);
  assert.throws(() => assertAllowed('http://10.0.0.5:9292', loadTargets(STARTER, {})), /ngoài danh sách/);
  assert.throws(() => brokerClient('http://10.0.0.5:9292', f, { root: STARTER }), /ngoài danh sách/);
  assert.equal(f.calls.length, 0);
});

test('toxi client: clean removes every toxic and enables the proxy', async () => {
  const f = fakeFetch([
    ['POST', '/proxies/visits', () => ({ body: {} })],
    ['GET', '/proxies/visits/toxics', () => ({ body: [{ name: 'rs' }, { name: 'probe' }] })],
    ['DELETE', /\/proxies\/visits\/toxics\/\w+/, () => ({ status: 204 })],
  ]);
  await toxiClient('http://127.0.0.1:8474', f).clean('visits');
  assert.deepEqual(f.calls.map((c) => `${c.method} ${new URL(c.url).pathname}`), ['POST /proxies/visits', 'GET /proxies/visits/toxics', 'DELETE /proxies/visits/toxics/rs', 'DELETE /proxies/visits/toxics/probe']);
});

test('eureka: instances of the registry answer', () => {
  const body = { applications: { application: [{ name: 'VISITS-SERVICE', instance: [{ hostName: 'toxiproxy', port: { $: 8082 }, status: 'UP' }] }] } };
  assert.deepEqual(eurekaInstances(body), [{ app: 'VISITS-SERVICE', host: 'toxiproxy', port: 8082, status: 'UP' }]);
  assert.deepEqual(eurekaInstances({}), []);
});

test('docker: compose services with pinned image and ports; container checks (digest, loopback, running)', () => {
  const text = fs.readFileSync(path.join(STARTER, 'docker-compose.yml'), 'utf8');
  const s = composeServices(text);
  assert.equal(Object.keys(s).length, 8);
  for (const [name, v] of Object.entries(s)) assert.match(v.image, /@sha256:[0-9a-f]{64}$/, name);
  const pinned = s['api-gateway'].image;
  const digest = pinned.split('@')[1];
  const good = { 'api-gateway': { running: true, configImage: pinned, repoDigests: [`springcommunity/spring-petclinic-api-gateway@${digest}`], ports: { '8080/tcp': [{ HostIp: '127.0.0.1', HostPort: '8080' }] } } };
  assert.deepEqual(verifyContainers(good, { 'api-gateway': s['api-gateway'] }), []);
  const bad = { 'api-gateway': { running: true, configImage: 'springcommunity/spring-petclinic-api-gateway:4.2.0', repoDigests: ['springcommunity/spring-petclinic-api-gateway@sha256:' + '0'.repeat(64)], ports: { '8080/tcp': [{ HostIp: '0.0.0.0', HostPort: '8080' }] } } };
  assert.equal(verifyContainers(bad, { 'api-gateway': s['api-gateway'] }).length, 2);
  assert.equal(verifyContainers({}, { 'api-gateway': s['api-gateway'] }).length, 1, 'missing container');
});

test('fetch_sources: SHA-256 mismatch deletes the temporary file and fails; a good file is kept; --check never downloads', async () => {
  const good = Buffer.from('export const request = 1;\n');
  const sha = crypto.createHash('sha256').update(good).digest('hex');
  const p = tmpProject({ 'sut/sources.json': JSON.stringify({ files: [{ path: 'vendor/client.js', url: 'http://127.0.0.1:1/client.js', sha256: sha }] }) });
  try {
    const bad = await fetchSources(p.root, { fetchImpl: fakeFetch([['GET', '/client.js', () => ({ body: 'tampered' })]]) });
    assert.equal(bad.ok, false);
    assert.deepEqual(fs.readdirSync(path.join(p.root, 'sut/downloads/vendor')), []);
    const chk = await fetchSources(p.root, { check: true, fetchImpl: fakeFetch([]) });
    assert.equal(chk.ok, false);
    const ok = await fetchSources(p.root, { fetchImpl: fakeFetch([['GET', '/client.js', () => ({ body: good.toString() })]]) });
    assert.equal(ok.ok, true, ok.problems.join('\n'));
    const f2 = fakeFetch([]);
    assert.equal((await fetchSources(p.root, { fetchImpl: f2 })).ok, true);
    assert.equal(f2.calls.length, 0, 'present and good: not downloaded again');
    fs.writeFileSync(path.join(p.root, 'sut/downloads/vendor/client.js'), 'edited');
    assert.equal((await fetchSources(p.root, { check: true })).ok, false, 'edited download is caught');
  } finally { p.cleanup(); }
});

test('repro: wrong input exits 2 (bug id, missing steps, times < 2, target outside the list, non-GET without body type)', async () => {
  const p = tmpProject({ 'qa-targets.json': JSON.stringify({ targets: [{ origin: 'http://127.0.0.1:8080' }] }) });
  try {
    copyFixtureFeature(p.root);
    assert.equal(await reproMain(['example', 'BUG-1'], { root: p.root }), 2);
    assert.equal(await reproMain(['example', 'BUG-01'], { root: p.root }), 2);
    write(p.root, 'qa-runs/example/evidence/bugs/BUG-01/repro.json', JSON.stringify({ steps: [{ method: 'GET', url: 'http://10.0.0.5:8080/x' }] }));
    assert.equal(await reproMain(['example', 'BUG-01'], { root: p.root }), 2);
    assert.equal(await reproMain(['example', 'BUG-01', '--times=1'], { root: p.root }), 2);
    assert.ok(stepIssues([{ method: 'DELETE', url: 'http://127.0.0.1:8080/x' }], { targets: ['http://127.0.0.1:8080'], loopbackAliases: true }).length > 0);
  } finally { p.cleanup(); }
});

test('repro: runs every step N times, writes repro-output.txt, hides secrets', async () => {
  const p = tmpProject({ 'qa-targets.json': JSON.stringify({ targets: [{ origin: 'http://127.0.0.1:8080' }] }) });
  try {
    copyFixtureFeature(p.root);
    write(p.root, 'qa-runs/example/evidence/bugs/BUG-01/repro.json', JSON.stringify({ title: 'owner thiếu', steps: [{ method: 'GET', url: 'http://127.0.0.1:8080/api/gateway/owners/9999', expect: '404' }] }));
    const f = fakeFetch([['GET', '/api/gateway/owners/9999', () => ({ status: 200, body: '' })]]);
    const code = await reproMain(['example', 'BUG-01', '--times=3'], { root: p.root, fetchImpl: f, env: { QA_BROKER_DB_PASSWORD: 'secret-value-123' } });
    assert.equal(code, 0);
    assert.equal(f.calls.length, 3);
    const out = fs.readFileSync(path.join(p.root, 'qa-runs/example/evidence/bugs/BUG-01/repro-output.txt'), 'utf8');
    assert.match(out, /Lần 3\/3/);
    assert.equal(redact('x secret-value-123 y', { QA_BROKER_DB_PASSWORD: 'secret-value-123' }), 'x *** y');
  } finally { p.cleanup(); }
});
