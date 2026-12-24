// Resilience of the owner details route when visits-service is slow or down (contract-plan.md section 5).
// Oracle from the pinned code: ApiGatewayController.getOwnerDetails calls visits inside the circuit breaker
// "getOwnerDetails" with the fallback emptyVisitsForPets; ApiGatewayApplication sets a TimeLimiter of 10 s; client.js
// aborts after 15 s (REQUEST_TIMEOUT_MS). run_tests.mjs proves the gateway goes through Toxiproxy before this file runs.
// Every case: breaker read before and after (counters add up over the life of the gateway: deltas only), toxic removed
// in finally (withToxic), x/N reported.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { URLS, target, xOfN, note } from '../../../scripts/lib/contract.mjs';
import { toxiClient, withToxic } from '../../../scripts/lib/toxi.mjs';
import { ownerCall, breakerOf, breakerDelta, rsPrecondition } from '../../../scripts/lib/eureka.mjs';

const GW = target(URLS.gateway);
const toxi = toxiClient(target(URLS.toxiproxy));
const OWNER = 6;
let baseline;

const breaker = async () => breakerOf(await (await fetch(`${GW}/actuator/circuitbreakers`)).json(), 'getOwnerDetails');
async function calls(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(await ownerCall(GW, OWNER));
  return out;
}

before(async () => {
  baseline = await ownerCall(GW, OWNER);
  assert.equal(baseline.status, 200, `baseline: ${JSON.stringify(baseline)}`);
  assert.ok(baseline.visits > 0, 'owner 6 has seed visits');
});

test('TC-009 RS-2 visits slower than the time limiter: 200 with no visits after about 10 s', { timeout: 120000 }, async (t) => {
  const b0 = await breaker();
  const pre = rsPrecondition(b0);
  if (!pre.ok) { t.todo(`không kết luận: ${pre.reason}`); xOfN(t, 0, 2, 'không kết luận'); return; }
  const res = await withToxic(toxi, 'visits', { name: 'rs-2', type: 'latency', attributes: { latency: 12000 } }, () => calls(2));
  const d = breakerDelta(b0, await breaker());
  const x = res.filter((r) => r.status === 200 && r.visits === 0 && r.ms >= 9000 && r.ms <= 14500).length;
  xOfN(t, x, res.length, '200, visits rỗng, 9–14,5 s');
  note(t, { calls: res, breaker_before: b0, breaker_delta: d });
  assert.equal(d.notPermitted, 0, 'fallback must come from the time limiter, not from an open circuit');
  assert.ok(d.failed >= 1, `the breaker must record the timeouts: ${JSON.stringify(d)}`);
  assert.equal(x, res.length, JSON.stringify(res));
});

test('TC-010 RS-3 visits proxy down: 200 with no visits, fast', { timeout: 60000 }, async (t) => {
  const b0 = await breaker();
  const pre = rsPrecondition(b0);
  if (!pre.ok) { t.todo(`không kết luận: ${pre.reason}`); xOfN(t, 0, 3, 'không kết luận'); return; }
  const res = await withToxic(toxi, 'visits', { disable: true }, () => calls(3));
  const d = breakerDelta(b0, await breaker());
  const x = res.filter((r) => r.status === 200 && r.visits === 0 && r.ms < 3000).length;
  xOfN(t, x, res.length, '200, visits rỗng, dưới 3 s');
  note(t, { calls: res, breaker_before: b0, breaker_delta: d });
  assert.equal(d.notPermitted, 0);
  assert.equal(x, res.length, JSON.stringify(res));
});

test('TC-011 RS-NC a toxic on a proxy that is not on the route has no effect', { timeout: 60000 }, async (t) => {
  const res = await withToxic(toxi, 'visits-offroute', { name: 'rs-nc', type: 'latency', attributes: { latency: 12000 } }, () => calls(3));
  const x = res.filter((r) => r.status === 200 && r.visits === baseline.visits && r.ms < 3000).length;
  xOfN(t, x, res.length, `200, ${baseline.visits} lượt khám như nền, dưới 3 s`);
  note(t, { calls: res });
  assert.equal(x, res.length, JSON.stringify(res));
});
