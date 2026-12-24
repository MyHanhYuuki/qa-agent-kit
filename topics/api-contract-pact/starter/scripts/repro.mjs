#!/usr/bin/env node
// Runs the requests of a bug again: node scripts/repro.mjs <feature> <BUG-nn> [--times=N]   (N >= 2, default 2)
// Input: qa-runs/<feature>/evidence/bugs/<BUG-nn>/repro.json, written by hand, on a path other than the test code:
//   { "title": "…", "steps": [ { "method": "GET", "url": "http://127.0.0.1:8080/…", "expect": "<oracle, AC or Qn>",
//       "headers": { … }, "body": { … } } ] }
// Rules: every URL is in qa-targets.json (C-47); only GET, HEAD and, with a JSON body, POST (a repro reads or adds
// data, it never deletes); no toxic is set here: a resilience bug is reproduced with run_tests.mjs --part=resilience.
// Each run sends every step in order and writes status, time, Content-Type and the first 400 characters of the body;
// the output of all runs goes to evidence/bugs/<BUG-nn>/repro-output.txt (LF), every secret of the environment
// (variables named like PASSWORD, SECRET, TOKEN) replaced by ***.
// Exit 0 every run ran (whatever the answers); 1 a request could not be sent; 2 wrong input.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTargets, isAllowed } from './check_target.mjs';

const BUG_ID = /^BUG-\d{2,3}$/;
const SECRET_NAME = /PASSWORD|SECRET|TOKEN/i;

export function redact(text, env = process.env) {
  const vals = Object.entries(env).filter(([k, v]) => v && v.length >= 6 && SECRET_NAME.test(k)).map(([, v]) => v).sort((a, b) => b.length - a.length);
  return vals.reduce((t, v) => t.split(v).join('***'), String(text));
}

export function stepIssues(steps, cfg) {
  const issues = [];
  if (!Array.isArray(steps) || !steps.length) return ['repro.json không có steps'];
  steps.forEach((s, i) => {
    const m = String(s.method ?? 'GET').toUpperCase();
    if (!['GET', 'HEAD', 'POST'].includes(m)) issues.push(`steps[${i}]: phương thức ${m} không dùng để tái hiện (chỉ GET, HEAD, POST có thân JSON)`);
    if (m === 'POST' && (s.body === undefined || typeof s.body !== 'object')) issues.push(`steps[${i}]: POST cần body JSON`);
    if (!isAllowed(String(s.url ?? ''), cfg)) issues.push(`steps[${i}]: ${s.url} ngoài qa-targets.json (C-47)`);
  });
  return issues;
}

export async function main(argv = process.argv.slice(2), { root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), fetchImpl = fetch, env = process.env } = {}) {
  const [feature, bug, ...rest] = argv;
  const times = Number((rest.find((a) => a.startsWith('--times=')) ?? '--times=2').split('=')[1]);
  const problems = [];
  if (!feature || !fs.existsSync(path.join(root, 'qa-runs', feature))) problems.push(`không có qa-runs/${feature ?? '<feature>'}/`);
  if (!BUG_ID.test(bug ?? '')) problems.push(`mã bug "${bug ?? ''}" sai dạng BUG-nn`);
  if (rest.some((a) => !a.startsWith('--times='))) problems.push(`cờ lạ: ${rest.join(' ')}`);
  if (!Number.isInteger(times) || times < 2) problems.push('--times phải là số nguyên ≥ 2 (tái hiện ít nhất hai lần)');
  const folder = path.join(root, 'qa-runs', feature ?? '', 'evidence', 'bugs', bug ?? '');
  let spec = null;
  if (!problems.length) {
    const f = path.join(folder, 'repro.json');
    if (!fs.existsSync(f)) problems.push(`không có qa-runs/${feature}/evidence/bugs/${bug}/repro.json`);
    else {
      try { spec = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { problems.push(`repro.json hỏng: ${e.message}`); }
      if (spec) {
        try { problems.push(...stepIssues(spec.steps, loadTargets(root, env))); } catch (e) { problems.push(e.message); }
      }
    }
  }
  if (problems.length) { for (const p of problems) console.log(`Dừng: ${p}`); return 2; }
  const parts = [];
  for (let i = 1; i <= times; i++) {
    parts.push(`-- Lần ${i}/${times}: ${bug} ${spec.title ?? ''}, ${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}`);
    for (const [j, s] of spec.steps.entries()) {
      const method = String(s.method ?? 'GET').toUpperCase();
      const t0 = performance.now();
      try {
        const r = await fetchImpl(s.url, { method, headers: { ...(s.body ? { 'Content-Type': 'application/json' } : {}), ...(s.headers ?? {}) }, body: s.body ? JSON.stringify(s.body) : undefined, signal: AbortSignal.timeout(30000) });
        const body = await r.text();
        parts.push(`${j + 1}. ${method} ${s.url} -> ${r.status} ${r.headers.get('content-type') ?? '-'}, ${Math.round(performance.now() - t0)} ms, ${body.length} ký tự`);
        parts.push(`   thân: ${body.slice(0, 400).replace(/\s+/g, ' ') || '(rỗng)'}`);
        if (s.expect) parts.push(`   mong đợi: ${s.expect}`);
      } catch (e) {
        console.log(`Dừng ở lần ${i}, bước ${j + 1}: ${e.name} ${e.message}`);
        return 1;
      }
    }
  }
  const out = path.join(folder, 'repro-output.txt');
  fs.writeFileSync(out, `${redact(parts.join('\n'), env)}\n`);
  console.log(`repro ${feature} ${bug}: ${times} lần, ${spec.steps.length} bước mỗi lần; ${path.relative(root, out).split(path.sep).join('/')}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main();
