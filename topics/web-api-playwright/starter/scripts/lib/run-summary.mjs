// Shared by run-tests.mjs and run-evidence.mjs (and code-hash by build-rtm.mjs): one summary schema for every
// official run, so the RTM can tell which run a result came from and whether the test code still matches it (C-05).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Files whose change makes an earlier run stale. Line endings are normalised so Windows and Linux give the same hash.
export const TEST_CODE = ['tests', 'playwright.config.ts', 'package.json', 'package-lock.json'];

/** sha256 (12 hex) over the test code: same code → same hash. Used to prove "the RTM run matches the current code". */
export function codeHash(root = process.cwd()) {
  const files = [];
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    if (fs.statSync(p).isDirectory()) {
      for (const e of fs.readdirSync(p)) if (e !== 'node_modules') walk(path.join(p, e));
    } else files.push(p);
  };
  for (const t of TEST_CODE) walk(path.join(root, t));
  const h = createHash('sha256');
  for (const f of files.map((x) => path.relative(root, x).split(path.sep).join('/')).sort()) {
    h.update(`${f}\n`);
    h.update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n'));
  }
  return h.digest('hex').slice(0, 12);
}

/** Commit of the test repo (information for bug reports, ADD-35); null when git is not available. */
export function gitCommit() {
  const r = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** UTC run id: <prefix>-YYYYMMDD-HHMMSS (same clock for every script). */
export function runIdOf(prefix, now = new Date()) {
  const p2 = (n) => String(n).padStart(2, '0');
  return `${prefix}-${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}-${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}${p2(now.getUTCSeconds())}`;
}

// Environment faults (C-08, PW-25): network, sleeping server, request budget. Such a test is Blocked, not Failed.
export const ENV_ERROR = /EnvError|Hết ngân sách|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN|net::ERR_|503 Service Unavailable|status(?: code)?:? 503\b/i;

/**
 * Turn the raw Playwright JSON report into the run summary (schema: tooling-web-api-playwright.md section 4).
 * meta: { runId, triggeredBy, scope, browser, project }
 */
export function summarize(j, meta) {
  const strip = (s) => String(s ?? '').replace(/\x1b\[[0-9;]*m/g, '');
  const clean = (s) => strip(s).split('\n')[0];
  // Full message without the call log: keeps Expected / Received so triage can quote real values.
  // The repo path is removed too, so no machine path ends up in the committed JSON.
  const repoRoot = process.cwd();
  // Three forms of the root: backslash, JSON-escaped (double backslash) and forward slash.
  const rootForms = [...new Set([repoRoot, repoRoot.replace(/\\/g, '\\\\'), repoRoot.replace(/\\/g, '/')])];
  const detail = (s) => rootForms.reduce((t, f) => t.split(f).join('<repo>'), strip(s).split(/\n\s*Call log:/)[0]).trim().slice(0, 1500);
  const tests = [];
  const teardown = []; // api-teardown: not a test case, kept as run info (ledger sweep, request / failed-login counts)
  const walk = (s) => {
    (s.suites ?? []).forEach(walk);
    for (const sp of s.specs ?? [])
      for (const t of sp.tests) {
        if (t.projectName === 'api-teardown') {
          const r = t.results.at(-1) ?? {};
          teardown.push({ status: r.status, annotations: (r.annotations ?? []).map((a) => ({ type: a.type, description: a.description })) });
          continue;
        }
        const r = t.results.at(-1) ?? {};
        const errors = (r.errors ?? []).map((e) => clean(e.message)).filter(Boolean);
        const error_details = (r.errors ?? []).map((e) => detail(e.message)).filter(Boolean);
        tests.push({
          tc_id: sp.title.match(/TC-\d+/)?.[0] ?? sp.title,
          title: sp.title,
          status: r.status, // what really happened: passed | failed | timedOut | skipped
          expected_status: t.expectedStatus, // "failed" = known bug marked with test.fail()
          outcome: t.status, // Playwright verdict: expected | unexpected | flaky | skipped
          duration_ms: r.duration,
          retry_count: r.retry ?? 0,
          error: errors[0] ?? null,
          errors, // every error, incl. expect.soft (first line = assertion name)
          error_details, // same errors, full text with Expected / Received
          env_error: r.status !== 'passed' && error_details.some((e) => ENV_ERROR.test(e)), // environment fault → Blocked in the RTM
          // trace kept by --trace=retain-on-failure (relative path; triage cites it, D-03)
          trace: (r.attachments ?? []).filter((a) => a.name === 'trace' && a.path).map((a) => path.relative(repoRoot, a.path).split(path.sep).join('/'))[0] ?? null,
          // test.info().annotations, without duplicates. Only type + description: Playwright adds `location.file`
          // = absolute path on THIS machine (must not be committed)
          annotations: [...(t.annotations ?? []), ...(r.annotations ?? [])]
            .map((a) => ({ type: a.type, description: a.description }))
            .filter((a, i, all) => all.findIndex((b) => b.type === a.type && b.description === a.description) === i),
        });
      }
  };
  j.suites.forEach(walk);
  tests.sort((a, b) => a.tc_id.localeCompare(b.tc_id));
  const count = (f) => tests.filter(f).length;
  return {
    run_id: meta.runId,
    triggered_by: meta.triggeredBy,
    scope: meta.scope,
    browser: meta.browser,
    project: meta.project,
    commit: gitCommit(),
    code_hash: codeHash(),
    summary: {
      total: tests.length,
      passed: count((t) => t.outcome === 'expected'), // Playwright view: includes known bugs that failed as expected
      failed: count((t) => t.outcome === 'unexpected'),
      flaky: count((t) => t.outcome === 'flaky'),
      skipped: count((t) => t.outcome === 'skipped'),
      expected_fail: count((t) => t.expected_status === 'failed' && t.status !== 'passed'), // known bugs still failing
      env_error: count((t) => t.env_error),
    },
    total_duration_ms: Math.round(j.stats.duration),
    ...(teardown.length ? { api_teardown: teardown } : {}),
    tests,
  };
}
