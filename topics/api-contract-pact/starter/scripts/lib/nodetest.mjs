// Running one part of a feature with node --test and reading its report (lib/reporter.mjs).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPORTER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'reporter.mjs');

/** Environment of a normal part: the hooks of the negative controls (QA_NC*, QA_PACT_URLS) never reach it. */
export function scrubEnv(env) {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !/^QA_NC/i.test(k) && k.toUpperCase() !== 'QA_PACT_URLS'));
}

const rel = (root, f) => (f ? path.relative(root, f.startsWith('file:') ? fileURLToPath(f) : f).split(path.sep).join('/') : f);

/** { summary, tests } from the JSON lines of the reporter; summary null when the report has none. */
export function parseReport(text, root = process.cwd()) {
  const tests = [];
  let summary = null;
  for (const line of String(text).split('\n')) {
    if (!line.trim()) continue;
    let ev;
    try { ev = JSON.parse(line); } catch { continue; }
    if (ev.type === 'test:summary') { summary = ev.counts; continue; }
    if (ev.details?.type === 'suite') continue;
    const err = ev.details?.error;
    const outcome = ev.todo ? 'todo' : ev.skip ? 'skipped' : ev.type === 'test:fail' ? 'failed' : 'passed';
    tests.push({
      name: ev.name, file: rel(root, ev.file), line: ev.line, nesting: ev.nesting ?? 0, tc: String(ev.name).match(/TC-\d{3}/g) ?? [],
      outcome, duration_ms: ev.details?.duration_ms, note: typeof ev.todo === 'string' ? ev.todo : typeof ev.skip === 'string' ? ev.skip : undefined,
      error: err ? String(err.message).split('\n').find((l) => l.trim())?.slice(0, 300) : undefined,
      exc: err ? err.name ?? err.code : undefined, where: err?.where ? rel(root, err.where.replace(/:(\d+)$/, '')) + `:${err.where.match(/:(\d+)$/)[1]}` : undefined,
    });
  }
  return { summary, tests };
}

/** Runs `node --test` on the files (absolute paths) one at a time; resolves { exit, output, report }. */
export function runNodeTests({ root, files, env, reportFile, timeoutMs = 900000 }) {
  return new Promise((resolve) => {
    const args = ['--test', '--test-concurrency=1', `--test-reporter=${pathToFileURL(REPORTER).href}`, `--test-reporter-destination=${reportFile}`,
      '--test-reporter=spec', '--test-reporter-destination=stdout', ...files];
    let output = '';
    const p = spawn(process.execPath, args, { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => { output += `\nrun_tests: hết ${timeoutMs} ms, dừng tiến trình test\n`; p.kill(); }, timeoutMs);
    p.stdout.setEncoding('utf8').on('data', (d) => { output += d; process.stdout.write(d); });
    p.stderr.setEncoding('utf8').on('data', (d) => { output += d; process.stderr.write(d); });
    p.on('close', (code) => {
      clearTimeout(timer);
      const text = fs.existsSync(reportFile) ? fs.readFileSync(reportFile, 'utf8') : '';
      resolve({ exit: code ?? 3, output, report: parseReport(text, root) });
    });
  });
}

/** Test files of a part of a feature: tests/<part>/<feature>/*.test.mjs, sorted. */
export function partFiles(root, part, feature) {
  const dir = path.join(root, 'tests', part, feature);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.test.mjs')).sort().map((f) => path.join(dir, f)) : [];
}

/** Properties recorded by the tests through lib/contract.mjs (JSON lines { test, kind, value }), grouped by test name. */
export function readProps(file) {
  const out = {};
  if (!file || !fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const { test, kind, value } = JSON.parse(line);
      ((out[test] ??= {})[kind] ??= []).push(value);
    } catch { /* a broken line is ignored: the test that wrote it is still in the report */ }
  }
  return out;
}
