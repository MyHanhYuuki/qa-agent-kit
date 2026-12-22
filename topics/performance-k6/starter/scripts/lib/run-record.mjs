// Pure helpers of run-k6.mjs and build-slo.mjs: run id, code hash, k6 exit codes, server histogram delta, the measured
// value of each threshold. No Docker, no network (unit-tested with node --test).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { counts, thresholdResults } from '../../k6/lib/summary.js';

/** run-<UTC> from a Date: run-20261223T101500Z. */
export const runId = (d = new Date()) => `run-${d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')}`;

/** Exit codes of k6 v2.4.0 (errext/exitcodes/codes.go); 99 is the only "thresholds have failed". */
export const K6_EXIT = {
  0: 'ok', 97: 'cloud-test-run-failed', 98: 'cloud-failed-to-get-progress', 99: 'thresholds-have-failed',
  100: 'setup-timeout', 101: 'teardown-timeout', 102: 'generic-timeout', 103: 'stopped-by-rest-api', 104: 'invalid-config',
  105: 'external-abort', 106: 'cannot-start-rest-api', 107: 'script-exception', 108: 'script-aborted', 109: 'go-panic',
  110: 'marked-as-failed',
};
export const exitMeaning = (code) => K6_EXIT[code] ?? (code === 255 ? 'k6-error (module not found or bad command)' : 'unknown');

/** sha256 (first 16 hex) over the files that decide what a run does; missing files are named in the hash input. */
export function codeHash(root, files) {
  const h = crypto.createHash('sha256');
  for (const f of [...files].sort()) {
    const p = path.join(root, f);
    h.update(`${f}\n`);
    h.update(fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r/g, '') : '<missing>');
  }
  return h.digest('hex').slice(0, 16);
}

/** Files under a folder, relative to root, forward slashes. */
export function listFiles(root, dir) {
  const acc = [];
  const w = (d) => {
    if (!fs.existsSync(path.join(root, d))) return;
    for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
      const q = `${d}/${e.name}`;
      if (e.isDirectory()) w(q); else acc.push(q);
    }
  };
  w(dir);
  return acc;
}

/** Classic Prometheus histogram lines of one metric with label path="<p>" -> { count, sum, buckets: {le: n} } summed over other labels. */
export function promHistogram(text, metric, pathLabel) {
  const res = { count: 0, sum: 0, buckets: {} };
  const re = new RegExp(`^${metric}_(bucket|sum|count)\\{([^}]*)\\}\\s+([0-9.eE+-]+|NaN|\\+Inf)\\s*$`);
  for (const line of String(text || '').split('\n')) {
    const m = re.exec(line.trim());
    if (!m) continue;
    const labels = Object.fromEntries([...m[2].matchAll(/(\w+)="((?:[^"\\]|\\.)*)"/g)].map((x) => [x[1], x[2]]));
    if (labels.path !== pathLabel) continue;
    const v = Number(m[3]);
    if (m[1] === 'count') res.count += v;
    else if (m[1] === 'sum') res.sum += v;
    else res.buckets[labels.le] = (res.buckets[labels.le] ?? 0) + v;
  }
  return res;
}

/** after - before of two promHistogram results; mean in ms (null without requests). */
export function histDelta(before, after) {
  const count = after.count - before.count;
  const sum = after.sum - before.sum;
  const buckets = {};
  for (const le of Object.keys(after.buckets)) buckets[le] = after.buckets[le] - (before.buckets[le] ?? 0);
  return { count, sum_s: Number(sum.toFixed(6)), mean_ms: count > 0 ? Number(((sum / count) * 1000).toFixed(2)) : null, buckets };
}

/** Value a threshold expression reads from a k6 metric: "p(95)<300" -> values["p(95)"]. */
export function measured(summary, key, expr) {
  const stat = /^([a-z]+(?:\([\d.]+\))?)/.exec(expr)?.[1];
  const v = summary?.metrics?.[key]?.values;
  if (!v || !stat) return null;
  if (stat === 'count' && v.count === undefined) return 0;
  return typeof v[stat] === 'number' ? Number(v[stat].toFixed(4)) : null;
}

/** Facts of a k6 summary for the run record: counts (missing dropped_iterations = 0), thresholds with NFR and value, metrics. */
export function extractK6(summary, trace, main) {
  const thresholds = thresholdResults(summary, trace).map((t) => ({ ...t, value: measured(summary, t.key, t.expr) }));
  const metrics = {};
  for (const [k, m] of Object.entries(summary?.metrics ?? {})) {
    if (m.type === 'trend' || m.type === 'rate' || k === 'dropped_iterations') metrics[k] = m.values;
  }
  return { counts: counts(summary, main), thresholds, metrics, duration_s: Number(((summary?.state?.testRunDurationMs ?? 0) / 1000).toFixed(1)) };
}

/**
 * Outcome of a run. Normal run: "thresholds-ok" when k6 exits 0, "thresholds-failed" on 99. Control run (fault injected
 * to prove the oracle can fail): "control-red-on-target" only when k6 exits 99 AND a threshold of the target NFR failed.
 * Any other exit code is a run error (env, script), never a verdict on the system.
 */
export function outcome({ exitCode, thresholds, controlNfr }) {
  const failed = thresholds.filter((t) => !t.ok);
  if (exitCode !== 0 && exitCode !== 99) return 'run-error';
  if (controlNfr) {
    if (exitCode !== 99) return 'control-not-red';
    return failed.some((t) => String(t.nfr ?? '').split(';').includes(controlNfr)) ? 'control-red-on-target' : 'control-red-elsewhere';
  }
  if (exitCode === 0) return failed.length ? 'run-error' : 'thresholds-ok';
  return 'thresholds-failed';
}
