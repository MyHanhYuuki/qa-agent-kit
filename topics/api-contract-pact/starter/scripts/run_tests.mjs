#!/usr/bin/env node
// One run of a feature: node scripts/run_tests.mjs <feature> --draft [--part=consumer|provider|negative|resilience]
//                       node scripts/run_tests.mjs <feature> --official            (all four parts; executor only)
// Stop with exit 2 before any work when: qa-runs/<feature>/ is missing; check_contract.mjs finds an error; an address
// of the run is not in qa-targets.json; a fetched source is missing or has another SHA-256; and, --official only:
// a gate label is not filled (Chốt HITL #0 intake.md, #1 q-and-a.md, #2 contract-plan.md), a run file is not committed,
// the tree is not clean (the consumer version is the commit SHA), QA_BROKER_DB_PASSWORD is not set.
// Order (a part runs with what it needs: provider after consumer, negative after provider):
//   official: stack.mjs up --fresh --via-proxy (empty broker, checked: no pacticipant) | draft: stack as it is
//   containers on the pinned digest, ports on 127.0.0.1; toxics reset
//   consumer   node --test tests/consumer/<feature>/*.test.mjs into a new pact folder of the run; pacts checked against
//              the interactions the tests declare (no merged pact)
//   publish    every pact, consumer version (official: commit SHA; draft: <sha7>-draft.<run id>), branch
//              (official: current git branch; draft: draft)
//   provider   restart api-gateway (fresh breaker counters and instance cache), node --test tests/provider/<feature>/
//              with publication of the verification results; record-deployment of the providers the run has a pact for;
//              can-i-deploy of every consumer version of the run, which must rest on a verification published by this run
//   negative   node --test tests/negative/<feature>/ (each case a child process, own branch or no publication)
//   resilience gateway through Toxiproxy (switched when needed), route proof, node --test tests/resilience/<feature>/
//   always     toxics and disabled proxies left by the tests make the run invalid-env; then every proxy is reset
// Outcome and exit (lib/record.mjs): passed 0; failed, incomplete 1; bad input or closed gate 2; run-error, invalid-env 3.
// Record: official qa-runs/<feature>/run-results/run-<UTC>.json + .log, pacts copied to pacts/; draft
// test-results/contract-draft/<feature>/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, URLS, DEPLOY_ENV, RS, PROVIDER_SERVICE } from './lib/env.mjs';
import { gateIssues, uncommitted, dirtyTree, head, branch } from './lib/gates.mjs';
import { evaluate, exitCode, runId, codeHash } from './lib/record.mjs';
import { runNodeTests, partFiles, scrubEnv, readProps } from './lib/nodetest.mjs';
import { newPactDir, pactIssues, readPacts } from './lib/pactfiles.mjs';
import { brokerClient, providerVersion, isFresh, verifiedThisRun } from './lib/broker.mjs';
import { toxiClient, leftoverIssues } from './lib/toxi.mjs';
import { breakerOf } from './lib/eureka.mjs';
import { pinnedServices } from './lib/docker.mjs';
import { checkContract, declaredInteractions } from './check_contract.mjs';
import { loadTargets, isAllowed } from './check_target.mjs';
import { fetchSources } from './fetch_sources.mjs';
import * as stack from './stack.mjs';

export const PARTS = ['consumer', 'provider', 'negative', 'resilience'];
const NEEDS = { consumer: [], provider: ['consumer'], negative: ['consumer', 'provider'], resilience: [] };
export const RUN_FILES = ['tests', 'scripts', 'package.json', 'package-lock.json', 'docker-compose.yml', 'toxiproxy.json', 'qa-targets.json', 'sut/sources.json'];
export const FEATURE_FILES = ['requirement/requirement.md', 'test-cases.csv', 'contract-plan.md', 'intake.md', 'q-and-a.md'];
const PROVIDERS = Object.keys(PROVIDER_SERVICE);

export function parseArgs(argv) {
  const pos = argv.filter((a) => !a.startsWith('--'));
  const flags = argv.filter((a) => a.startsWith('--'));
  const mode = flags.filter((f) => f === '--draft' || f === '--official');
  const part = flags.find((f) => f.startsWith('--part='))?.split('=')[1] ?? null;
  const unknown = flags.filter((f) => !['--draft', '--official'].includes(f) && !f.startsWith('--part='));
  if (pos.length !== 1) throw new Error('cần đúng một <feature>');
  if (mode.length !== 1) throw new Error('cần đúng một trong --draft, --official');
  if (unknown.length) throw new Error(`cờ lạ: ${unknown.join(' ')}`);
  if (part !== null && mode[0] === '--official') throw new Error('--part chỉ dùng với --draft (lần chính thức chạy đủ bốn phần)');
  if (part !== null && !PARTS.includes(part)) throw new Error(`--part phải là ${PARTS.join(', ')}`);
  return { feature: pos[0], mode: mode[0].slice(2), part };
}

export function partsToRun(part) {
  if (!part) return [...PARTS];
  const want = new Set([part, ...NEEDS[part]]);
  return PARTS.filter((p) => want.has(p));
}

/** Official run: the consumer version is the commit SHA of a clean tree. */
export function officialIssues({ head: sha, dirty, consumerVersion }) {
  const issues = [];
  if (!sha) issues.push('không đọc được commit HEAD (repo git chưa có commit?)');
  if (dirty?.length) issues.push(`cây chưa sạch (${dirty.length} file: ${dirty.slice(0, 5).join(', ')}): consumer version phải là một commit`);
  if (sha && consumerVersion !== sha) issues.push(`consumer version ${consumerVersion} khác SHA commit ${sha}`);
  return issues;
}

function preflight(root, a) {
  const issues = [];
  if (!fs.existsSync(path.join(root, 'qa-runs', a.feature))) return [`không có thư mục qa-runs/${a.feature}/`];
  issues.push(...checkContract(root).errors.map((e) => `check_contract ${e.rule} ${e.where}: ${e.msg}`));
  try {
    const cfg = loadTargets(root);
    for (const [k, u] of Object.entries(URLS)) if (!isAllowed(u, cfg)) issues.push(`${k} ${u} ngoài qa-targets.json (C-47)`);
  } catch (e) { issues.push(e.message); }
  if (a.mode === 'official') {
    issues.push(...gateIssues(root, a.feature));
    issues.push(...uncommitted(root, [...RUN_FILES, ...FEATURE_FILES.map((f) => `qa-runs/${a.feature}/${f}`)]).map((f) => `chưa commit: ${f}`));
    const sha = head(root);
    issues.push(...officialIssues({ head: sha, dirty: dirtyTree(root), consumerVersion: sha }));
    if (!process.env.QA_BROKER_DB_PASSWORD) issues.push('thiếu QA_BROKER_DB_PASSWORD: lần chính thức dựng lại broker sạch');
  }
  return issues;
}

function versions(root) {
  const v = (p) => { try { return JSON.parse(fs.readFileSync(path.join(root, 'node_modules', p, 'package.json'), 'utf8')).version; } catch { return null; } };
  return { node: process.version, pact: v('@pact-foundation/pact'), 'pact-core': v('@pact-foundation/pact-core'), 'pact-cli': v('@pact-foundation/pact-cli') };
}

async function breaker() {
  try {
    const r = await fetch(`${URLS.gateway}/actuator/circuitbreakers`, { signal: AbortSignal.timeout(10000) });
    return breakerOf(await r.json(), RS.breaker);
  } catch { return null; }
}

export async function main(argv = process.argv.slice(2), root = ROOT) {
  let a;
  try { a = parseArgs(argv); } catch (e) { console.log(`run_tests: ${e.message}`); return 2; }
  const started = new Date();
  const id = runId(started);
  const issues = preflight(root, a);
  const src = await fetchSources(root, { check: true });
  issues.push(...src.problems);
  if (issues.length) {
    for (const i of issues) console.log(`❌ ${i}`);
    console.log(`run_tests: dừng trước khi chạy (${issues.length} vấn đề), mã thoát 2`);
    return 2;
  }
  const parts = partsToRun(a.part);
  const needStack = parts.some((p) => p !== 'consumer');
  const out = a.mode === 'official' ? path.join(root, 'qa-runs', a.feature, 'run-results') : path.join(root, 'test-results', 'contract-draft', a.feature);
  fs.mkdirSync(out, { recursive: true });
  const work = path.join(root, 'test-results', 'runs', id);
  fs.mkdirSync(work, { recursive: true });
  const log = [];
  const say = (m) => { console.log(m); log.push(m); };
  const sha = head(root), sha7 = head(root, true);
  const consumerVersion = a.mode === 'official' ? sha : `${sha7 ?? 'nogit'}-draft.${id.slice(4)}`;
  const consumerBranch = a.mode === 'official' ? branch(root) ?? 'main' : 'draft';
  const pinned = pinnedServices(root);
  const providerVersions = Object.fromEntries(PROVIDERS.map((p) => [p, providerVersion(pinned[p].image)]));
  const envIssues = [], runErrors = [], deploy = [], partResults = [], steps = {};
  if (Object.keys(process.env).some((k) => /^QA_NC/i.test(k))) say('lưu ý: biến QA_NC* có trong môi trường; phần thường chạy không có nó (scrubEnv)');
  const baseEnv = { ...scrubEnv(process.env), QA_CONSUMER_VERSION: consumerVersion, QA_CONSUMER_BRANCH: consumerBranch, QA_BROKER_URL: URLS.broker };
  let pactDir = null;
  const toxi = needStack ? toxiClient(URLS.toxiproxy, fetch, { root }) : null;
  const broker = brokerClient(URLS.broker, fetch, { root });

  const runPart = async (part, env) => {
    const files = partFiles(root, part, a.feature);
    const propsFile = path.join(work, `${part}.props.jsonl`);
    const t0 = Date.now();
    say(`== ${part}: ${files.length} file`);
    if (!files.length) {
      // node --test without a file argument would run every test it finds (unit tests included): never spawn it empty
      const res = { part, ran: true, exit: 0, summary: { tests: 0, passed: 0, failed: 0, cancelled: 0, skipped: 0, todo: 0 }, tests: [], seconds: 0, error: `không có file test ở tests/${part}/${a.feature}/` };
      partResults.push(res);
      return res;
    }
    const r = await runNodeTests({ root, files, env: { ...env, QA_PROPS_FILE: propsFile }, reportFile: path.join(work, `${part}.report.jsonl`) });
    log.push(r.output);
    const props = readProps(propsFile);
    const tests = r.report.tests.map((t) => ({ part, ...t, properties: props[t.name] ?? {} }));
    const res = { part, ran: true, exit: r.exit, summary: r.report.summary, tests, seconds: Math.round((Date.now() - t0) / 1000) };
    partResults.push(res);
    return res;
  };

  try {
    if (needStack) {
      if (a.mode === 'official') {
        say('== stack: dựng lại sạch (down -v, up --via-proxy)');
        const u = await stack.up({ root, viaProxy: true, fresh: true, log: say });
        if (u.code !== 0) envIssues.push(...u.issues.map((x) => `stack: ${x}`));
      }
      if (!envIssues.length) envIssues.push(...stack.containerIssues(root));
      if (!envIssues.length) {
        const left = leftoverIssues(await toxi.proxies());
        if (left.length) say(`toxiproxy lúc bắt đầu: ${left.join('; ')} (dọn trước khi chạy)`);
        await toxi.reset();
      }
      if (!envIssues.length && a.mode === 'official') {
        const pp = await broker.pacticipants();
        steps.broker_fresh = isFresh(pp);
        if (!steps.broker_fresh) envIssues.push(`broker không sạch: đã có ${(pp._embedded?.pacticipants ?? []).map((p) => p.name).join(', ') || 'dữ liệu'}`);
      }
    }
    if (!envIssues.length && needStack && await broker.ensureEnvironment(DEPLOY_ENV)) say(`broker: tạo môi trường ${DEPLOY_ENV}`);
    if (!envIssues.length && parts.includes('consumer')) {
      pactDir = newPactDir(root, id);
      const since = Date.now();
      const c = await runPart('consumer', { ...baseEnv, QA_PACT_DIR: pactDir });
      const after = afterConsumer(c, pactIssues(pactDir, { startedAt: since, declared: declaredInteractions(root, a.feature) }));
      runErrors.push(...after.runErrors);
      if (after.skipped) { steps.skipped = after.skipped; say(after.skipped); }
      const unknown = Object.values(declaredByConsumer(root, a.feature)).flat().filter((p) => !PROVIDERS.includes(p));
      if (unknown.length) runErrors.push(`provider không có trong bộ ghim (PROVIDERS, docker-compose.yml): ${[...new Set(unknown)].join(', ')}`);
      if (parts.includes('provider') && !after.skipped && !runErrors.length) {
        const byConsumer = {};
        for (const p of readPacts(pactDir)) (byConsumer[p.json.consumer.name] ??= []).push({ consumer: p.json.consumer.name, provider: p.json.provider.name, content: fs.readFileSync(p.file, 'utf8') });
        steps.publish = [];
        for (const [consumer, pacts] of Object.entries(byConsumer)) {
          await broker.publish({ pacticipant: consumer, version: consumerVersion, branch: consumerBranch, pacts });
          steps.publish.push({ consumer, version: consumerVersion, branch: consumerBranch, pacts: pacts.map((p) => p.provider) });
          say(`publish ${consumer}@${consumerVersion} nhánh ${consumerBranch}: ${pacts.map((p) => p.provider).join(', ')}`);
        }
      }
    }
    let providerOk = false;
    if (!envIssues.length && !runErrors.length && !steps.skipped && parts.includes('provider')) {
      say('== restart api-gateway (bộ đếm circuit breaker, bộ nhớ đệm instance)');
      stack.restartGateway(root);
      const g = await stack.waitGateway();
      if (!g.ok) throw new Error(`gateway không sẵn sàng sau restart (${JSON.stringify(g.last)})`);
      const verifyStart = Date.now() - 5000;
      const pvEnv = Object.fromEntries(PROVIDERS.map((p) => [`QA_PROVIDER_VERSION_${p.replace(/-/g, '_').toUpperCase()}`, providerVersions[p]]));
      const pr = await runPart('provider', { ...baseEnv, ...pvEnv, QA_PUBLISH: '1' });
      if (pr.exit === 0) {
        providerOk = true;
        steps.record_deployment = [];
        for (const p of recordTargets(declaredByConsumer(root, a.feature), PROVIDERS)) {
          await broker.recordDeployment({ pacticipant: p, version: providerVersions[p], environment: DEPLOY_ENV });
          steps.record_deployment.push({ pacticipant: p, version: providerVersions[p], environment: DEPLOY_ENV });
        }
        for (const [consumer, declaredProviders] of Object.entries(declaredByConsumer(root, a.feature))) {
          const c = await broker.canIDeploy({ pacticipant: consumer, version: consumerVersion, environment: DEPLOY_ENV });
          deploy.push({ pacticipant: consumer, version: consumerVersion, environment: DEPLOY_ENV, deployable: c.deployable, reason: c.reason });
          runErrors.push(...deployIssues({ consumer, declaredProviders, rows: c.rows, since: verifyStart, providerVersions }).map((x) => `can-i-deploy ${consumer}: ${x}`));
          say(`can-i-deploy ${consumer}@${consumerVersion} → ${DEPLOY_ENV}: ${c.deployable ? 'có' : 'không'} (${c.reason ?? ''})`);
        }
      } else {
        steps.skipped = 'provider verify đỏ: không record-deployment, không can-i-deploy, không chạy phần negative';
        say(steps.skipped);
      }
    }
    if (!envIssues.length && !runErrors.length && parts.includes('negative') && providerOk) {
      await runPart('negative', { ...baseEnv, QA_PACT_DIR_MAIN: pactDir ?? '' });
    }
    if (!envIssues.length && parts.includes('resilience')) {
      if ((await stack.currentMode()) !== 'proxy') {
        say('== đổi đường: customers, visits đăng ký Eureka bằng tên toxiproxy');
        const u = await stack.up({ root, viaProxy: true, log: say });
        if (u.code !== 0) envIssues.push(...u.issues.map((x) => `đổi đường: ${x}`));
      }
      if (!envIssues.length) {
        steps.route = await stack.routeProof();
        say(`đường gateway → visits: ${steps.route.onRoute ? 'qua toxiproxy' : 'KHÔNG chứng minh được'} (thử ${steps.route.probe?.ms} ms)`);
        if (!steps.route.onRoute) envIssues.push(...steps.route.problems.map((x) => `đường: ${x}`));
      }
      if (!envIssues.length) {
        steps.breaker_before = await breaker();
        await runPart('resilience', { ...baseEnv });
        steps.breaker_after = await breaker();
      }
    }
  } catch (e) {
    runErrors.push(`${e.name}: ${e.message}`);
    log.push(String(e.stack));
  } finally {
    if (toxi) {
      try {
        const left = leftoverIssues(await toxi.proxies());
        steps.toxics_after = left;
        envIssues.push(...left.map((x) => `sau lần chạy: ${x}`));
        await toxi.reset();
        const still = leftoverIssues(await toxi.proxies());
        envIssues.push(...still.map((x) => `không dọn được: ${x}`));
      } catch (e) { envIssues.push(`không đọc được Toxiproxy để dọn toxic: ${e.message}`); }
    }
  }
  const result = evaluate({ parts: partResults, envIssues, runErrors, deploy });
  const code = exitCode(result);
  let containers = {};
  try { if (needStack) containers = Object.fromEntries(Object.entries((await import('./lib/docker.mjs')).containerInfo(root, stack.composeEnv())).map(([s, c]) => [s, { image: c.configImage, repo_digests: c.repoDigests, running: c.running }])); } catch { /* recorded as empty */ }
  const tests = partResults.flatMap((p) => p.tests);
  const rec = {
    run_id: id, mode: a.mode, feature: a.feature, parts, started_at: started.toISOString(), finished_at: new Date().toISOString(),
    commit: sha7, dirty: uncommitted(root, RUN_FILES).length > 0, code_hash: codeHash(root),
    consumer_version: consumerVersion, branch: consumerBranch, provider_versions: providerVersions, containers,
    sources: src.files.map((f) => ({ path: f.path, sha256: f.sha256 })), versions: versions(root), steps, deploy,
    summary: Object.fromEntries(partResults.map((p) => [p.part, { exit: p.exit, ...p.summary, recorded: p.tests.length, seconds: p.seconds }])),
    results: result.results, tests, outcome: result.outcome, valid: result.valid, reasons: result.reasons, exit_code: code,
  };
  fs.writeFileSync(path.join(out, `${id}.json`), `${JSON.stringify(rec, null, 1)}\n`);
  fs.writeFileSync(path.join(out, `${id}.log`), `${log.join('\n').replace(/\r\n/g, '\n')}\n`);
  if (a.mode === 'official' && pactDir) {
    const committed = path.join(root, 'pacts');
    fs.rmSync(committed, { recursive: true, force: true });
    fs.mkdirSync(committed, { recursive: true });
    for (const p of readPacts(pactDir)) fs.copyFileSync(p.file, path.join(committed, p.name));
  }
  const r = result.results;
  const reps = tests.flatMap((t) => (t.properties.x_of_n ?? []).map((x) => `${t.tc[0] ?? t.name} ${x.x}/${x.n}`)).join(', ');
  console.log(`${id} ${a.mode} ${a.feature}: ${result.outcome} (${result.valid ? 'hợp lệ' : 'không hợp lệ'}); ${result.total} test: ${r.passed} passed, ${r.failed} failed, ${r.skipped} skipped, ${r.todo} todo${reps ? `; x/N ${reps}` : ''}; mã thoát ${code}; ${path.relative(root, out).split(path.sep).join('/')}/${id}.json`);
  for (const x of result.reasons) console.log(`  - ${x}`);
  return code;
}

/**
 * After the consumer part. A consumer test that is red is a contract failure (outcome failed), not a broken run:
 * PactV3 does not write the interaction of a red test, so "missing interaction" and "no pact file of the pair" are
 * expected then and dropped; publish and provider are skipped (reported in steps.skipped). Any other pact problem
 * (merged, older file, undeclared pair) stays a run error. All tests green but a problem left: run error.
 */
export function afterConsumer(part, issues) {
  const red = (part.tests ?? []).some((t) => t.outcome === 'failed' && t.tc?.length);
  if (!red) return { runErrors: issues.map((x) => `pact: ${x}`), skipped: null };
  const expected = (x) => /: thiếu tương tác "|^không có file pact của cặp /.test(x);
  return { runErrors: issues.filter((x) => !expected(x)).map((x) => `pact: ${x}`), skipped: 'consumer test đỏ: không publish, không verify, không can-i-deploy (kết cục failed)' };
}

/**
 * can-i-deploy of one consumer version: every provider the run declared a pact for must be a pinned provider and have
 * a matrix row verified by this run (lib/broker.mjs verifiedThisRun). The broker answers only for the integrations it
 * knows in the environment, so the list comes from the pacts of the run, never from the rows. Problems are run errors.
 */
export function deployIssues({ consumer, declaredProviders, rows, since, providerVersions }) {
  const issues = [];
  const known = {};
  for (const p of [...new Set(declaredProviders)]) {
    if (!providerVersions[p]) issues.push(`provider ${p} có pact của ${consumer} nhưng không có phiên bản ghim (không được verify)`);
    else known[p] = providerVersions[p];
  }
  if (Object.keys(known).length) issues.push(...verifiedThisRun((rows ?? []).filter((r) => r.consumer?.name === consumer), { since, providerVersions: known }).problems);
  return issues;
}

/**
 * Providers recorded as deployed: only the pinned providers the run has a pact for. A pinned provider without a pact of
 * this feature is unknown to a fresh broker, and record-deployment of it answers 404 (a run error that depends on which
 * feature ran first on the broker). A declared provider that is not pinned is reported by deployIssues.
 */
export function recordTargets(declared, pinned) {
  const want = new Set(Object.values(declared).flat());
  return pinned.filter((p) => want.has(p));
}

/** Consumers of the run (pacticipants that publish pacts), from the consumer tests. */
function declaredByConsumer(root, feature) {
  const out = {};
  for (const k of Object.keys(declaredInteractions(root, feature))) (out[k.split('|')[0]] ??= []).push(k.split('|')[1]);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main();
