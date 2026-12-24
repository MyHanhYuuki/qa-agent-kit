// Helpers of the test files (consumer, provider, negative, resilience). run_tests.mjs sets the variables; a test file
// run by hand gets safe defaults (pacts under test-results/pacts/manual, no publication of verification results).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, URLS, PROVIDER_BRANCH } from './env.mjs';
import { loadTargets, assertAllowed } from '../check_target.mjs';

export { URLS };

/** Output folder of PactV3 (consumer tests must use it: check_contract.mjs CC-2). */
export function pactDir() {
  return process.env.QA_PACT_DIR || path.join(ROOT, 'test-results', 'pacts', 'manual');
}

/** Negative control hook of a consumer test (set only by the child processes of tests/negative/). */
export const ncCase = () => process.env.QA_NC || '';

/** Branch of the consumer versions just published; provider tests select pacts by it (never a bare `latest`). */
export function consumerBranch() {
  const b = process.env.QA_CONSUMER_BRANCH;
  if (!b) throw new Error('thiếu QA_CONSUMER_BRANCH: provider test chạy qua node scripts/run_tests.mjs');
  return b;
}

/** Branch of the provider version published with the verification results (lib/env.mjs PROVIDER_BRANCH). */
export const providerBranch = () => PROVIDER_BRANCH;

export const publishResults = () => process.env.QA_PUBLISH === '1';
export const providerVersionOf = (provider) => process.env[`QA_PROVIDER_VERSION_${provider.replace(/-/g, '_').toUpperCase()}`] || `${provider}-local`;

/** Checks an address of a test against qa-targets.json (C-47) and returns it. */
export function target(url) {
  assertAllowed(url, loadTargets(ROOT));
  return url;
}

function prop(t, kind, value) {
  const file = process.env.QA_PROPS_FILE;
  if (file) fs.appendFileSync(file, `${JSON.stringify({ test: t.name, kind, value })}\n`);
}

/** x of n calls met the oracle (resilience: check_contract.mjs CC-7). */
export function xOfN(t, x, n, what) {
  t.diagnostic(`x/N ${x}/${n} ${what}`);
  prop(t, 'x_of_n', { x, n, what });
}

/** Record of a negative control: case, red (the mutation failed where expected), where (the mismatch seen). */
export function negativeControl(t, rec) {
  t.diagnostic(`${rec.case}: ${rec.red ? 'đỏ đúng chỗ' : 'KHÔNG đỏ đúng chỗ'} ${rec.where ?? ''}`);
  prop(t, 'negative_control', rec);
}

/**
 * State handlers of a provider test, each wrapped so an error while setting up a state is recorded (state_error) before
 * it reaches the Verifier: the run is then a run error (CDC-09), not a contract failure. Accepts a function or
 * { setup, teardown }. check_contract.mjs CC-12 requires it.
 */
export function guardStates(t, handlers) {
  const wrap = (state, fn) => async (...args) => {
    try { return await fn(...args); } catch (e) {
      prop(t, 'state_error', { state, message: String(e?.message ?? e).slice(0, 300) });
      throw e;
    }
  };
  return Object.fromEntries(Object.entries(handlers).map(([state, h]) => [state, typeof h === 'function' ? wrap(state, h)
    : { ...h, ...(h.setup ? { setup: wrap(state, h.setup) } : {}), ...(h.teardown ? { teardown: wrap(state, h.teardown) } : {}) }]));
}

/** Extra facts of a test kept in the run record (breaker before / after, calls). */
export const note = (t, value) => prop(t, 'note', value);
