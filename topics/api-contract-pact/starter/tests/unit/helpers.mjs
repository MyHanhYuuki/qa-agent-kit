// Helpers of the unit tests: a throw-away project folder and a fake fetch. No network, no Docker.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const STARTER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FIXTURE_FEATURE = path.join(STARTER, 'tests', 'unit', 'fixtures', 'example');

/** Temporary project with the given files ({ 'rel/path': 'text' }); removed by the returned cleanup. */
export function tmpProject(files = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-contract-unit-'));
  for (const [rel, text] of Object.entries(files)) write(root, rel, text);
  return { root, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}

export function write(root, rel, text) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
  return p;
}

/** Copy of the example feature of tests/unit/fixtures/ under qa-runs/<feature>/ of root. */
export function copyFixtureFeature(root, feature = 'example') {
  fs.cpSync(FIXTURE_FEATURE, path.join(root, 'qa-runs', feature), { recursive: true });
}

/** fetch stand-in: routes is [[method, regexOrString, handler(url, init) -> { status, body }], ...]; calls are logged. */
export function fakeFetch(routes) {
  const calls = [];
  const fn = async (url, init = {}) => {
    const method = (init.method ?? 'GET').toUpperCase();
    calls.push({ method, url: String(url), body: init.body });
    for (const [m, re, h] of routes) {
      if (m !== method) continue;
      if (typeof re === 'string' ? String(url).endsWith(re) : re.test(String(url))) {
        const r = await h(String(url), init);
        const text = r.body === undefined ? '' : typeof r.body === 'string' ? r.body : JSON.stringify(r.body);
        return new Response([204, 304].includes(r.status) ? null : text, { status: r.status ?? 200, headers: { 'Content-Type': 'application/json' } });
      }
    }
    return new Response('not found', { status: 404 });
  };
  fn.calls = calls;
  return fn;
}

// Sources of good test files used by the checker tests (fixtures/tree/*.mjs.txt: text, never imported or run).
const fixture = (name) => fs.readFileSync(path.join(STARTER, 'tests', 'unit', 'fixtures', 'tree', name), 'utf8');
export const CONSUMER_A_OK = fixture('consumer-a.mjs.txt');

export const CONSUMER_B_OK = fixture('consumer-b.mjs.txt');

export const PROVIDER_OK = fixture('provider-a.mjs.txt');

export const PROVIDER_B_OK = fixture('provider-b.mjs.txt');

export const RS_OK = fixture('resilience.mjs.txt');

export const NC_OK = fixture('negative.mjs.txt');

/** A project with the four good test files above (pair A, pair B, providers, RS, NC). */
export function goodTree(extra = {}) {
  return tmpProject({
    'tests/consumer/example/owner.pact.test.mjs': CONSUMER_A_OK,
    'tests/consumer/example/visits.pact.test.mjs': CONSUMER_B_OK,
    'tests/provider/example/gateway.verify.test.mjs': PROVIDER_OK,
    'tests/provider/example/visits.verify.test.mjs': PROVIDER_B_OK,
    'tests/resilience/example/visits.rs.test.mjs': RS_OK,
    'tests/negative/example/cases.nc.test.mjs': NC_OK,
    ...extra,
  });
}
