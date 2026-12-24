// Route of the gateway -> visits-service calls and the circuit breaker of the gateway.
// A toxic acts only when the proxy is on the route: the registry must hold visits-service under the proxy name only
// (no other UP instance the gateway could pick), and a latency probe on the proxy must slow a real call down. Without
// that proof the resilience results say nothing (RS-NC shows a toxic on a proxy off the route has no effect).
// Resilience4j counters add up over the life of the gateway: cases read the breaker before and after and use deltas;
// a breaker already OPEN (or HALF_OPEN) would produce the fallback by itself, so the case cannot conclude.

/** [{ app, host, port, status }] of GET /eureka/apps (JSON). */
export function eurekaInstances(body) {
  const apps = body?.applications?.application ?? [];
  return (Array.isArray(apps) ? apps : [apps]).flatMap((a) => (Array.isArray(a.instance) ? a.instance : [a.instance]).filter(Boolean)
    .map((i) => ({ app: a.name, host: i.hostName, port: Number(i.port?.$ ?? i.port), status: i.status })));
}

export function routeVerdict({ instances, probe, minMs, app = 'VISITS-SERVICE', proxyHost = 'toxiproxy' }) {
  const problems = [];
  const up = (instances ?? []).filter((i) => i.app === app && i.status === 'UP');
  if (!up.some((i) => i.host === proxyHost)) problems.push(`Eureka: ${app} không có instance UP tên ${proxyHost} (chạy node scripts/stack.mjs up --via-proxy)`);
  const other = up.filter((i) => i.host !== proxyHost);
  if (other.length) problems.push(`Eureka: ${app} còn instance UP ngoài proxy (${other.map((i) => i.host).join(', ')}): gateway có thể đi đường thẳng`);
  if (!probe || probe.status !== 200 || !(probe.visits > 0)) problems.push(`lời gọi thử qua proxy không trả 200 có lượt khám (${JSON.stringify(probe)})`);
  else if (!(probe.ms >= minMs)) problems.push(`toxic latency ${minMs} ms trên proxy không làm chậm lời gọi (${probe.ms} ms): proxy không nằm trên đường`);
  return { onRoute: problems.length === 0, problems };
}

/** State of one breaker from GET /actuator/circuitbreakers, or null when the gateway has not created it yet. */
export function breakerOf(body, name) {
  const b = body?.circuitBreakers?.[name];
  return b ? { state: b.state, bufferedCalls: b.bufferedCalls, failedCalls: b.failedCalls, notPermittedCalls: b.notPermittedCalls, failureRate: b.failureRate } : null;
}

export function breakerDelta(before, after) {
  const n = (x, k) => Number(x?.[k] ?? 0);
  return { calls: n(after, 'bufferedCalls') - n(before, 'bufferedCalls'), failed: n(after, 'failedCalls') - n(before, 'failedCalls'), notPermitted: n(after, 'notPermittedCalls') - n(before, 'notPermittedCalls') };
}

export function rsPrecondition(before) {
  if (before && before.state !== 'CLOSED') return { ok: false, reason: `circuit breaker đang ${before.state} trước ca (bộ đếm cộng dồn từ lời gọi trước): fallback không chứng minh được gì` };
  return { ok: true, reason: '' };
}

/** One call of the owner details route: { status, visits, ms, note }. */
export async function ownerCall(gateway, owner, fetchImpl = fetch, timeoutMs = 30000) {
  const t0 = performance.now();
  try {
    const r = await fetchImpl(`${gateway}/api/gateway/owners/${owner}`, { signal: AbortSignal.timeout(timeoutMs) });
    const text = await r.text();
    let visits;
    try { const j = JSON.parse(text); visits = (j?.pets ?? []).reduce((n, p) => n + (p.visits?.length ?? 0), 0); } catch { /* not JSON */ }
    return { status: r.status, visits, ms: Math.round(performance.now() - t0), note: visits === undefined ? text.slice(0, 120) : '' };
  } catch (e) {
    return { status: 'ERR', visits: undefined, ms: Math.round(performance.now() - t0), note: e.name };
  }
}
