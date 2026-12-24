// Verifies the pacts of api-gateway (pair B) against the running visits-service (pinned image), called directly.
import { test } from 'node:test';
import { Verifier } from '@pact-foundation/pact';
import { URLS, target, consumerBranch, providerBranch, publishResults, providerVersionOf, guardStates } from '../../../scripts/lib/contract.mjs';

const VISITS = target(URLS.visits);

async function call(method, url, body) {
  const r = await fetch(target(url), { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`state: ${method} ${url} -> ${r.status}`);
  return r.json();
}

const pactUrls = process.env.QA_PACT_URLS ? process.env.QA_PACT_URLS.split(',') : null;

test('TC-005 IB-01 visits-service honours the pacts of api-gateway', { timeout: 180000 }, async (t) => {
  const source = pactUrls
    ? { pactUrls }
    : {
      pactBrokerUrl: target(URLS.broker),
      consumerVersionSelectors: [{ branch: consumerBranch(), latest: true }],
      publishVerificationResult: publishResults(),
      providerVersion: providerVersionOf('visits-service'),
      providerVersionBranch: providerBranch(),
    };
  await new Verifier({
    provider: 'visits-service',
    providerBaseUrl: VISITS,
    logLevel: 'warn',
    ...source,
    stateHandlers: guardStates(t, {
      // Seed data: pets 7 and 8 (owner 6) have visits; add one when a pet has none (IB-01).
      'pets 7 and 8 have visits': async () => {
        for (const pet of [7, 8]) {
          const list = await call('GET', `${VISITS}/owners/6/pets/${pet}/visits`);
          if (!list.length) await call('POST', `${VISITS}/owners/6/pets/${pet}/visits`, { date: '2026-12-24', description: 'contract state visit' });
        }
      },
    }),
  }).verifyProvider();
});
