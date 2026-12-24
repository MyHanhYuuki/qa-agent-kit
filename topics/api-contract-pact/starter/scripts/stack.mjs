#!/usr/bin/env node
// The local stack (docker-compose.yml): node scripts/stack.mjs up [--via-proxy] [--fresh] | down | status
//   up           fetched sources present (fetch_sources --check), `compose up -d --wait`, every container on the pinned
//                digest with ports on 127.0.0.1 only, gateway answering owner 6 with visits
//   --via-proxy  customers-service and visits-service register in Eureka as "toxiproxy" (resilience mode); waits for
//                the registry and proves with a latency probe on the proxy that the gateway really goes through it
//                (the gateway caches the instance list: tens of seconds after a switch it may still call the old address)
//   --fresh      `down -v` first: empty broker database (official runs)
//   down         `down -v --remove-orphans` (volumes removed, images kept)
//   status       containers, digests, route of VISITS-SERVICE, toxics
// QA_BROKER_DB_PASSWORD is required by `up` (typed on the command line or set by CI; never written to a file).
// Exit 0 ready; 1 the stack does not come up as pinned (digest, port, health, route); 2 bad input or missing sources.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, URLS, RS } from './lib/env.mjs';
import { docker, composeFile, projectName, pinnedServices, containerInfo, verifyContainers } from './lib/docker.mjs';
import { toxiClient, withToxic, leftoverIssues } from './lib/toxi.mjs';
import { eurekaInstances, routeVerdict, ownerCall } from './lib/eureka.mjs';
import { fetchSources } from './fetch_sources.mjs';
import { assertAllowed, loadTargets } from './check_target.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const PROBE_MS = 800;

/** Environment of docker compose: route variables of the mode; a placeholder password for commands that create nothing. */
export function composeEnv({ viaProxy = null, needPassword = false } = {}, base = process.env) {
  const env = { ...base };
  if (!env.QA_BROKER_DB_PASSWORD) {
    if (needPassword) throw new Error('thiếu biến môi trường QA_BROKER_DB_PASSWORD (mật khẩu CSDL của broker; gõ ở dòng lệnh, không ghi vào file)');
    env.QA_BROKER_DB_PASSWORD = 'not-used-by-this-command';
  }
  if (viaProxy !== null) {
    env.QA_EUREKA_PREFER_IP = viaProxy ? 'false' : 'true';
    env.QA_VISITS_HOST = viaProxy ? 'toxiproxy' : 'visits-service';
    env.QA_CUSTOMERS_HOST = viaProxy ? 'toxiproxy' : 'customers-service';
  }
  return env;
}

export const compose = (root, args, env, timeoutMs) => docker(['compose', '-f', composeFile(root), '-p', projectName(root), ...args], { env, cwd: root, timeoutMs });

async function getJson(url, init) {
  assertAllowed(url, loadTargets(ROOT));
  const r = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000), ...init });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}

export const instances = async () => eurekaInstances(await getJson(`${URLS.eureka}/eureka/apps`));

/** 'proxy' when VISITS-SERVICE is UP only as toxiproxy, 'direct' when UP only elsewhere, 'mixed' or 'unknown' otherwise. */
export async function currentMode() {
  try {
    const up = (await instances()).filter((i) => i.app === RS.app && i.status === 'UP');
    if (up.length && up.every((i) => i.host === 'toxiproxy')) return 'proxy';
    if (up.length && up.every((i) => i.host !== 'toxiproxy')) return 'direct';
    return up.length ? 'mixed' : 'unknown';
  } catch { return 'unknown'; }
}

/** Waits until owner 6 answers 200 with visits twice in a row (gateway caches and restarts). */
export async function waitGateway(timeoutMs = 180000) {
  const t0 = Date.now();
  let ok = 0, last;
  while (Date.now() - t0 < timeoutMs) {
    last = await ownerCall(URLS.gateway, RS.owner);
    ok = last.status === 200 && last.visits > 0 ? ok + 1 : 0;
    if (ok >= 2) return { ok: true, seconds: Math.round((Date.now() - t0) / 1000), last };
    await sleep(3000);
  }
  return { ok: false, seconds: Math.round((Date.now() - t0) / 1000), last };
}

/** Registry + latency probe on the proxy (lib/eureka.mjs routeVerdict); retried while the gateway cache settles. */
export async function routeProof(timeoutMs = 150000) {
  const t0 = Date.now();
  const toxi = toxiClient(URLS.toxiproxy, fetch, { root: ROOT });
  let v;
  while (Date.now() - t0 < timeoutMs) {
    const inst = await instances().catch(() => []);
    const probe = await withToxic(toxi, RS.proxy, { name: 'route-probe', type: 'latency', attributes: { latency: PROBE_MS } }, () => ownerCall(URLS.gateway, RS.owner));
    v = { ...routeVerdict({ instances: inst, probe, minMs: PROBE_MS }), instances: inst.filter((i) => i.app === RS.app), probe };
    if (v.onRoute) return v;
    await sleep(5000);
  }
  return v;
}

export function restartGateway(root = ROOT) {
  const r = compose(root, ['restart', 'api-gateway'], composeEnv());
  if (r.code !== 0) throw new Error(`restart api-gateway lỗi: ${r.stderr.trim().split('\n').at(-1)}`);
  const w = compose(root, ['up', '-d', '--no-recreate', '--wait', '--wait-timeout', '180', 'api-gateway'], composeEnv());
  if (w.code !== 0) throw new Error(`api-gateway không healthy sau restart: ${w.stderr.trim().split('\n').at(-1)}`);
}

export function containerIssues(root = ROOT) {
  return verifyContainers(containerInfo(root, composeEnv()), pinnedServices(root));
}

export async function up({ root = ROOT, viaProxy = false, fresh = false, log = console.log } = {}) {
  const src = await fetchSources(root, { check: true });
  if (!src.ok) return { code: 2, issues: src.problems };
  let env;
  try { env = composeEnv({ viaProxy, needPassword: true }); } catch (e) { return { code: 2, issues: [e.message] }; }
  const t0 = Date.now();
  if (fresh) {
    const d = compose(root, ['down', '-v', '--remove-orphans'], env);
    if (d.code !== 0) return { code: 1, issues: [`compose down -v lỗi: ${d.stderr.trim().split('\n').at(-1)}`] };
  }
  const r = compose(root, ['up', '-d', '--wait', '--wait-timeout', '400'], env, 900000);
  if (r.code !== 0) return { code: 1, issues: [`compose up lỗi: ${(r.stderr || r.stdout).trim().split('\n').slice(-3).join(' | ')}`] };
  log(`stack: compose up ${Math.round((Date.now() - t0) / 1000)} s`);
  const issues = containerIssues(root);
  if (issues.length) return { code: 1, issues };
  const g = await waitGateway();
  if (!g.ok) return { code: 1, issues: [`gateway không trả owner ${RS.owner} có lượt khám sau ${g.seconds} s (${JSON.stringify(g.last)})`] };
  log(`stack: gateway sẵn sàng sau ${g.seconds} s`);
  if (viaProxy) {
    const v = await routeProof();
    if (!v.onRoute) return { code: 1, issues: v.problems };
    log(`stack: gateway đi qua toxiproxy (thử latency ${PROBE_MS} ms: ${v.probe.ms} ms)`);
  }
  return { code: 0, issues: [], seconds: Math.round((Date.now() - t0) / 1000) };
}

export function down(root = ROOT) {
  const r = compose(root, ['down', '-v', '--remove-orphans'], composeEnv());
  return { code: r.code === 0 ? 0 : 1, issues: r.code === 0 ? [] : [r.stderr.trim()] };
}

async function status(root) {
  const info = containerInfo(root, composeEnv());
  for (const [s, c] of Object.entries(info)) console.log(`${s.padEnd(18)} ${c.running ? 'chạy' : 'dừng'} ${c.health ?? '-'} ${c.configImage}`);
  const issues = verifyContainers(info, pinnedServices(root));
  for (const i of issues) console.log(`❌ ${i}`);
  console.log(`đường VISITS-SERVICE: ${await currentMode()}`);
  try { for (const i of leftoverIssues(await toxiClient(URLS.toxiproxy, fetch, { root }).proxies())) console.log(`⚠️ ${i}`); } catch (e) { console.log(`toxiproxy: ${e.message}`); }
  return issues.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...flags] = process.argv.slice(2);
  const known = { up: ['--via-proxy', '--fresh'], down: [], status: [] };
  if (!known[cmd] || flags.some((f) => !known[cmd].includes(f))) {
    console.error('Dùng: node scripts/stack.mjs up [--via-proxy] [--fresh] | down | status');
    process.exitCode = 2;
  } else if (cmd === 'up') {
    const r = await up({ viaProxy: flags.includes('--via-proxy'), fresh: flags.includes('--fresh') });
    for (const i of r.issues) console.log(`❌ ${i}`);
    console.log(`stack up${flags.length ? ` ${flags.join(' ')}` : ''}: ${r.code === 0 ? `sẵn sàng (${r.seconds} s)` : 'lỗi'}, mã thoát ${r.code}`);
    process.exitCode = r.code;
  } else if (cmd === 'down') {
    const r = down();
    for (const i of r.issues) console.log(`❌ ${i}`);
    console.log(`stack down: mã thoát ${r.code}`);
    process.exitCode = r.code;
  } else process.exitCode = await status(ROOT);
}
