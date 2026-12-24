// Pact files of a run. Pact JS merges new interactions into a pact file that is already in its output folder, so an old
// file would carry interactions no test of this run produced: every run writes into its own new folder
// test-results/pacts/<run id>/ (newPactDir stops when it exists), and pactIssues compares what was written with what
// the consumer tests declare (check_contract.mjs declaredInteractions).
import fs from 'node:fs';
import path from 'node:path';

export function newPactDir(root, id) {
  const dir = path.join(root, 'test-results', 'pacts', id);
  if (fs.existsSync(dir)) throw new Error(`thư mục pact của lần chạy đã có: ${path.relative(root, dir)} (pact cũ sẽ bị gộp)`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function readPacts(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const file = path.join(dir, f);
    let json = null;
    try { json = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* reported by pactIssues */ }
    return { file, name: f, json, mtimeMs: fs.statSync(file).mtimeMs };
  });
}

/** Problems of the pact files written by the consumer part: missing pair, file older than the run, undeclared interaction. */
export function pactIssues(dir, { startedAt, declared }) {
  const issues = [];
  const pacts = readPacts(dir);
  const seen = new Set();
  for (const p of pacts) {
    if (!p.json) { issues.push(`${p.name}: JSON hỏng`); continue; }
    const pair = `${p.json.consumer?.name}|${p.json.provider?.name}`;
    seen.add(pair);
    if (p.mtimeMs < startedAt - 2000) issues.push(`${p.name}: file pact cũ hơn lúc bắt đầu lần chạy`);
    const want = declared[pair];
    if (!want) { issues.push(`${p.name}: cặp ${pair} không có consumer test nào khai báo`); continue; }
    for (const i of p.json.interactions ?? []) if (!want.includes(i.description)) issues.push(`${p.name}: tương tác "${i.description}" không do consumer test nào của lần chạy khai báo (pact gộp từ lần trước?)`);
    const got = new Set((p.json.interactions ?? []).map((i) => i.description));
    for (const d of want) if (!got.has(d)) issues.push(`${p.name}: thiếu tương tác "${d}"`);
  }
  for (const pair of Object.keys(declared)) if (!seen.has(pair)) issues.push(`không có file pact của cặp ${pair}`);
  return issues;
}
