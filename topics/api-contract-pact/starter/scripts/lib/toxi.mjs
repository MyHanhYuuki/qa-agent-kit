// Toxiproxy over its HTTP API. A toxic or a disabled proxy left behind changes every later run, so each case goes
// through withToxic (removed in finally), and run_tests.mjs lists what is left before its own safety reset: anything
// left by the tests makes the run invalid-env.
import { loadTargets, assertAllowed } from '../check_target.mjs';

export function toxiClient(base, fetchImpl = fetch, { root } = {}) {
  const url = base.replace(/\/$/, '');
  assertAllowed(url, loadTargets(root ?? process.cwd()));
  const call = async (method, p, body) => {
    const r = await fetchImpl(url + p, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
    const text = await r.text();
    if (!r.ok) throw new Error(`toxiproxy ${method} ${p}: HTTP ${r.status} ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : {};
  };
  const api = {
    proxies: () => call('GET', '/proxies'),
    addToxic: (proxy, t) => call('POST', `/proxies/${proxy}/toxics`, { name: t.name, type: t.type, stream: t.stream ?? 'downstream', toxicity: t.toxicity ?? 1, attributes: t.attributes ?? {} }),
    removeToxic: (proxy, name) => call('DELETE', `/proxies/${proxy}/toxics/${name}`),
    setEnabled: (proxy, enabled) => call('POST', `/proxies/${proxy}`, { enabled }),
    async clean(proxy) {
      await api.setEnabled(proxy, true);
      for (const t of await call('GET', `/proxies/${proxy}/toxics`)) await api.removeToxic(proxy, t.name);
    },
    /** Enables every proxy and removes every toxic (POST /reset of Toxiproxy). */
    reset: () => call('POST', '/reset'),
  };
  return api;
}

/** Problems of GET /proxies: a toxic still there, a proxy left disabled. */
export function leftoverIssues(proxies) {
  const issues = [];
  for (const p of Object.values(proxies ?? {})) {
    if (p.toxics?.length) issues.push(`toxic còn sót trên proxy ${p.name}: ${p.toxics.map((t) => `${t.name} (${t.type})`).join(', ')}`);
    if (p.enabled === false) issues.push(`proxy ${p.name} còn bị tắt`);
  }
  return issues;
}

/** Runs fn with one toxic (or the proxy disabled: { disable: true }) and always cleans the proxy afterwards. */
export async function withToxic(client, proxy, toxic, fn) {
  try {
    if (toxic.disable) await client.setEnabled(proxy, false);
    else await client.addToxic(proxy, toxic);
    return await fn();
  } finally {
    await client.clean(proxy);
  }
}
