// Outcome of a run from the parts it ran, the environment checks and the broker steps (tooling-api-contract-pact.md
// section 4). Order (the first that applies wins):
//   run-error    the results cannot be trusted: a part ran no test, node --test collected another number than the
//                report holds, a test without TC id (a test file that fails to load is reported under its file name),
//                cancelled tests, exit code of node --test inconsistent with the results, a state handler that threw
//                (state_error recorded by guardStates of lib/contract.mjs), an error of a step (publish,
//                pact files missing or merged, verification not done in this run, setup of a part)
//   invalid-env  the environment is not the pinned one: container digest, port outside 127.0.0.1, broker not fresh
//                (official), proxy not on the route of the resilience cases, toxic or disabled proxy left after the run
//   failed       a test failed (a negative control that stays green fails its test), can-i-deploy says no
//   incomplete   a test was skipped or todo (a resilience case that cannot conclude marks itself todo): never a pass
//   passed       every test passed and the run is valid
// Only passed, failed and incomplete are valid runs; build_rtm.mjs and compare_draft.mjs ignore the others.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const VALID = ['passed', 'failed', 'incomplete'];
const COUNTED = ['passed', 'failed', 'skipped', 'todo'];

export const runId = (now = new Date()) => `run-${now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')}`;

export function evaluate({ parts = [], envIssues = [], runErrors = [], deploy = [] } = {}) {
  const errors = [...runErrors];
  const by = Object.fromEntries(COUNTED.map((k) => [k, 0]));
  let total = 0;
  for (const p of parts.filter((x) => x.ran)) {
    const tests = p.tests ?? [];
    const s = p.summary;
    total += tests.length;
    for (const t of tests) if (by[t.outcome] !== undefined) by[t.outcome]++;
    if (p.error) errors.push(`${p.part}: ${p.error}`);
    if (!s) { errors.push(`${p.part}: không có tóm tắt của node --test (báo cáo trống hay tiến trình dừng giữa chừng)`); continue; }
    if (!tests.length || !s.tests) errors.push(`${p.part}: không test nào chạy (glob không khớp file nào cũng thoát 0)`);
    if (s.tests !== tests.length) errors.push(`${p.part}: node --test thu ${s.tests} test, báo cáo có ${tests.length}`);
    if (s.cancelled) errors.push(`${p.part}: ${s.cancelled} test bị huỷ (timeout hay tiến trình con dừng)`);
    for (const t of tests) if (!t.tc?.length && !t.nesting) errors.push(`${p.part}: test không có mã TC: ${t.name}`);
    for (const t of tests) for (const s of t.properties?.state_error ?? []) errors.push(`${p.part}: state handler "${s.state}" lỗi (${s.message}) ở ${t.name}: lỗi dựng dữ liệu, không phải hợp đồng (CDC-09)`);
    const failing = tests.filter((t) => t.outcome === 'failed').length;
    if (p.exit === 0 && failing) errors.push(`${p.part}: node --test thoát 0 nhưng có ${failing} test hỏng`);
    if (p.exit !== 0 && p.exit !== undefined && !failing && !s.cancelled) errors.push(`${p.part}: node --test thoát ${p.exit} nhưng không test nào hỏng`);
  }
  const deployNo = deploy.filter((d) => !d.deployable).map((d) => `can-i-deploy ${d.pacticipant}@${d.version}: không (${d.reason ?? 'không rõ lý do'})`);
  let outcome, reasons;
  if (errors.length) [outcome, reasons] = ['run-error', errors];
  else if (envIssues.length) [outcome, reasons] = ['invalid-env', envIssues];
  else if (by.failed || deployNo.length) [outcome, reasons] = ['failed', deployNo];
  else if (by.skipped || by.todo) [outcome, reasons] = ['incomplete', [`${by.skipped} skipped, ${by.todo} todo: không tính là đạt`]];
  else [outcome, reasons] = ['passed', []];
  return { outcome, valid: VALID.includes(outcome), reasons, results: by, total };
}

export const exitCode = (r) => ({ passed: 0, failed: 1, incomplete: 1 })[r.outcome] ?? 3;

// Files that decide what a run does; their hash ties a result to the code that produced it (build_rtm.mjs, C-05).
export const CODE_PATHS = ['tests', 'scripts', 'package.json', 'package-lock.json', 'docker-compose.yml', 'toxiproxy.json', 'qa-targets.json', 'sut/sources.json'];
const SKIP = new Set(['node_modules', 'downloads', 'fixtures']);

export function codeFiles(root) {
  const out = [];
  const walk = (rel) => {
    const p = path.join(root, rel);
    if (!fs.existsSync(p)) return;
    if (fs.statSync(p).isFile()) { out.push(rel); return; }
    for (const e of fs.readdirSync(p).sort()) if (!SKIP.has(e)) walk(`${rel}/${e}`);
  };
  for (const c of CODE_PATHS) walk(c);
  return out;
}

export function codeHash(root) {
  const h = crypto.createHash('sha256');
  for (const f of codeFiles(root)) {
    h.update(`${f}\0`);
    h.update(fs.readFileSync(path.join(root, f)).toString('latin1').replace(/\r\n/g, '\n'));
    h.update('\0');
  }
  return h.digest('hex');
}

/** Key of a test across runs: part and name (names carry the TC id and are unique in a feature). */
export const testKey = (t) => `${t.part}::${t.name}`;
