// Pact Broker over its HTTP API (publish, record-deployment, can-i-deploy, matrix): the same calls as `npx pact broker`
// without a child process, so the run records every answer. The broker URL is checked against qa-targets.json first.
import { loadTargets, assertAllowed } from '../check_target.mjs';

/** Provider version of a pinned image: "<tag>@<8 characters of the digest>"; the tag is the PetClinic release. */
export function providerVersion(imageRef, tag = '4.2.0') {
  const d = /@sha256:([0-9a-f]{8})/.exec(imageRef ?? '');
  if (!d) throw new Error(`ảnh không ghim digest: ${imageRef}`);
  return `${tag}@${d[1]}`;
}

/** A fresh broker holds no pacticipant (official runs start on `down -v` + `up`). */
export function isFresh(body) {
  const list = body?._embedded?.pacticipants;
  return Array.isArray(list) && list.length === 0;
}

/**
 * Rows of can-i-deploy / matrix must show, for every provider of providerVersions, a successful verification of that
 * provider version published after `since`: a verification inherited from another version with the same pact content
 * (the broker does that on purpose) proves nothing about this run.
 */
export function verifiedThisRun(rows, { since, providerVersions }) {
  const problems = [];
  for (const [prov, ver] of Object.entries(providerVersions)) {
    const mine = (rows ?? []).filter((r) => r.provider?.name === prov);
    if (!mine.length) { problems.push(`không có dòng matrix nào của provider ${prov}`); continue; }
    for (const r of mine) {
      const v = r.verificationResult;
      const who = `${r.consumer?.name}@${r.consumer?.version?.number} → ${prov}`;
      if (!v) problems.push(`${who}: chưa có kết quả verify`);
      else if (r.provider?.version?.number !== ver) problems.push(`${who}: verify bởi phiên bản ${r.provider?.version?.number}, lần chạy dùng ${ver}`);
      else if (!(Date.parse(v.verifiedAt) >= since)) problems.push(`${who}: kết quả verify lúc ${v.verifiedAt}, trước lần chạy (kế thừa từ lần khác)`);
      else if (!v.success) problems.push(`${who}: verify không đạt`);
    }
  }
  return { ok: problems.length === 0, problems };
}

export function brokerClient(base, fetchImpl = fetch, { root } = {}) {
  const url = base.replace(/\/$/, '');
  assertAllowed(url, loadTargets(root ?? process.cwd()));
  const call = async (method, p, body) => {
    const r = await fetchImpl(url + p, {
      method, headers: { Accept: 'application/hal+json, application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(60000),
    });
    const text = await r.text();
    if (!r.ok) throw new Error(`broker ${method} ${p}: HTTP ${r.status} ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : {};
  };
  const q = (o) => new URLSearchParams(o).toString();
  return {
    heartbeat: () => call('GET', '/diagnostic/status/heartbeat'),
    pacticipants: () => call('GET', '/pacticipants'),
    publish: ({ pacticipant, version, branch, pacts }) => call('POST', '/contracts/publish', {
      pacticipantName: pacticipant, pacticipantVersionNumber: version, branch,
      contracts: pacts.map((p) => ({ consumerName: p.consumer, providerName: p.provider, specification: 'pact', contentType: 'application/json', content: Buffer.from(p.content).toString('base64') })),
    }),
    /** Creates the environment when the broker has none of that name (a broker without seed data has no environment). */
    async ensureEnvironment(name) {
      const envs = await call('GET', '/environments');
      if ((envs._embedded?.environments ?? []).some((x) => x.name === name)) return false;
      await call('POST', '/environments', { name, displayName: name, production: name === 'production' });
      return true;
    },
    async recordDeployment({ pacticipant, version, environment }) {
      const envs = await call('GET', '/environments');
      const e = (envs._embedded?.environments ?? []).find((x) => x.name === environment);
      if (!e) throw new Error(`broker không có môi trường ${environment}`);
      return call('POST', `/pacticipants/${encodeURIComponent(pacticipant)}/versions/${encodeURIComponent(version)}/deployed-versions/environment/${e.uuid}`, {});
    },
    async canIDeploy({ pacticipant, version, environment }) {
      const body = await call('GET', `/can-i-deploy?${q({ pacticipant, version, environment })}`);
      return { deployable: body.summary?.deployable === true, reason: body.summary?.reason, rows: body.matrix ?? [], summary: body.summary };
    },
    version: (pacticipant, version) => call('GET', `/pacticipants/${encodeURIComponent(pacticipant)}/versions/${encodeURIComponent(version)}`),
  };
}
