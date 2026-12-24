// Verifies the pacts of petclinic-web against the running api-gateway (pinned image). Pacts are selected by the branch
// the run published (never a bare latest). State handlers set up data black-box, through public APIs only.
// QA_PACT_URLS (negative controls only) verifies a pact file instead and publishes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Verifier } from '@pact-foundation/pact';
import { URLS, target, consumerBranch, providerBranch, publishResults, providerVersionOf, guardStates } from '../../../scripts/lib/contract.mjs';

const GW = target(URLS.gateway);
const CUSTOMERS = target(URLS.customers);

async function call(method, url, body) {
  const r = await fetch(target(url), { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`state: ${method} ${url} -> ${r.status}`);
  return r.text();
}

const pactUrls = process.env.QA_PACT_URLS ? process.env.QA_PACT_URLS.split(',') : null;

test('TC-004 IA-01 IA-02 api-gateway honours the pacts of petclinic-web', { timeout: 180000 }, async (t) => {
  const source = pactUrls
    ? { pactUrls }
    : {
      pactBrokerUrl: target(URLS.broker),
      consumerVersionSelectors: [{ branch: consumerBranch(), latest: true }],
      publishVerificationResult: publishResults(),
      providerVersion: providerVersionOf('api-gateway'),
      providerVersionBranch: providerBranch(),
    };
  await new Verifier({
    provider: 'api-gateway',
    providerBaseUrl: GW,
    logLevel: 'warn',
    ...source,
    stateHandlers: guardStates(t, {
      // Seed owner 1 has a pet without visits: add one through the visit route of the gateway (IA-01).
      'owner 1 exists with a pet that has a visit': () => call('POST', `${GW}/api/visit/owners/1/pets/1/visits`, { date: '2026-12-24', description: 'contract state visit' }),
      // Prove the absence instead of assuming it: customers-service answers null for an unknown owner (IA-02).
      'owner 9999 does not exist': async () => {
        const body = (await call('GET', `${CUSTOMERS}/owners/9999`)).trim();
        assert.ok(body === '' || body === 'null', `owner 9999 exists: ${body.slice(0, 80)}`);
      },
    }),
  }).verifyProvider();
});
