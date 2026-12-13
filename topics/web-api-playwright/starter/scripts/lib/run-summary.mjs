// Shared by run-tests.mjs and run-evidence.mjs (hashes and run ids also by build-rtm.mjs, bug statuses also by
// check-docs.mjs): one summary schema for every official run, so the RTM can tell which run a result came from and
// whether the test code still matches it (C-05).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Test code in two parts (C-05). Line endings are normalised so Windows and Linux give the same hash.
// - Spec files (*.spec.ts / *.test.ts): one hash per file (`spec_hashes`). A change makes stale only the results of the
//   TCs in THAT spec; a later run of those TCs on the new spec replaces them, TC by TC.
// - Shared code (every other file in TEST_CODE: fixtures, pages, utils, api, data, config, package files): one hash
//   (`code_hash`). A change makes EVERY earlier result stale: a new full run is needed.
// NOT_RESULT_CODE is left out of both: tests/data/bugs.ts only maps BUG-xx → ticket for evidence folder names and changes
// no result (step 6 adds a line to it each time a bug is marked). tests/repro/ holds the bug-reporter repro files of step 6:
// the main Playwright config never loads them (playwright.repro.config.ts does), so they change no official result (R3-01).
// An entry ending in "/" excludes the whole folder.
export const TEST_CODE = ['tests', 'playwright.config.ts', 'package.json', 'package-lock.json'];
export const NOT_RESULT_CODE = ['tests/data/bugs.ts', 'tests/repro/'];
const isNotResultCode = (f) => NOT_RESULT_CODE.some((x) => (x.endsWith('/') ? f.startsWith(x) : f === x));
export const isSpecFile = (f) => /\.(spec|test)\.[cm]?[jt]s$/.test(f);

/** Every test-code file, repo-relative with "/" separators, sorted. */
function testCodeFiles(root) {
  const files = [];
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    if (fs.statSync(p).isDirectory()) {
      for (const e of fs.readdirSync(p)) if (e !== 'node_modules') walk(path.join(p, e));
    } else files.push(path.relative(root, p).split(path.sep).join('/'));
  };
  for (const t of TEST_CODE) walk(path.join(root, t));
  return files.filter((f) => !isNotResultCode(f)).sort();
}

function hashOf(root, files) {
  const h = createHash('sha256');
  for (const f of files) {
    h.update(`${f}\n`);
    h.update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n'));
  }
  return h.digest('hex').slice(0, 12);
}

/** sha256 (12 hex) over the SHARED test code (no spec file): same code → same hash. */
export function codeHash(root = process.cwd()) {
  return hashOf(root, testCodeFiles(root).filter((f) => !isSpecFile(f)));
}

/** sha256 (12 hex) of one spec file (repo-relative path); null when the file does not exist any more. */
export function specHash(file, root = process.cwd()) {
  return fs.existsSync(path.join(root, file)) ? hashOf(root, [file]) : null;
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

// Bug life cycle (bug-reporter section 4; CTFL v4.0.1 section 5.5): the ONLY valid values of the status cell of
// defects.md. The whole cell is matched (case-insensitive), an optional note in brackets may follow:
// "Reopened (not fixed)" is Reopened, never Fixed; a typo ("Clsoed") is no status at all.
export const BUG_STATUSES = ['New', 'Open', 'Assigned', 'Fixed', 'Retest', 'Reopened', 'Closed', 'Rejected', 'Duplicate', 'Deferred'];
export function bugStatusOf(cell) {
  const m = String(cell ?? '').trim().match(/^([A-Za-z]+)(?:\s*\([^)]*\))?$/);
  return (m && BUG_STATUSES.find((s) => s.toLowerCase() === m[1].toLowerCase())) || null;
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
  // Spec file of a test, repo-relative: the JSON report gives it relative to config.rootDir (= testDir)
  const specRoot = j.config?.rootDir ?? path.join(repoRoot, 'tests');
  const specOf = (f) => path.relative(repoRoot, path.resolve(specRoot, f)).split(path.sep).join('/');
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
          spec: specOf(sp.file ?? s.file ?? ''), // its spec file: the result stays valid while spec_hashes[spec] is unchanged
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
    code_hash: codeHash(), // shared test code
    spec_hashes: Object.fromEntries([...new Set(tests.map((t) => t.spec))].sort().map((f) => [f, specHash(f)])),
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
