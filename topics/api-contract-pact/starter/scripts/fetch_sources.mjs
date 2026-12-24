#!/usr/bin/env node
// Fetches the files of sut/sources.json (consumer code, config-server files, Java files cited by pair B) into
// sut/downloads/<path>, each from its URL pinned at a commit, and checks its SHA-256.
// Usage: node scripts/fetch_sources.mjs [--check]
//   --check  download nothing: every file must be present with the pinned SHA-256 (run_tests.mjs, stack.mjs use it)
// A file already present with the right SHA-256 is not downloaded again; a download with another SHA-256 is deleted
// (written to a temporary name first, renamed only when it matches). A 5xx or 429 answer or a network error is tried
// again, up to ATTEMPTS in all with a growing pause, or the Retry-After of the answer up to RETRY_AFTER_MAX_S seconds
// (a raw file host answers 503 or 429 now and then); another 4xx answer and a wrong SHA-256 are never tried again.
// Messages print both SHA-256 values in full.
// Exit 0 every file present and good; 1 a file is missing, mismatched or could not be downloaded; 2 bad input.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

export function readSources(root) {
  const p = path.join(root, 'sut', 'sources.json');
  const json = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const [i, f] of (json.files ?? []).entries()) {
    if (!f.path || !f.url || !/^[0-9a-f]{64}$/.test(f.sha256 ?? '') || f.path.includes('..')) throw new Error(`sut/sources.json: files[${i}] cần path, url, sha256 (64 hex)`);
  }
  return json;
}

export const ATTEMPTS = 3;
export const RETRY_AFTER_MAX_S = 30;

/** GET with retries on 5xx, 429 and network errors (pause Retry-After capped, else retryDelayMs × attempt); other 4xx fail at once. */
async function download(url, { fetchImpl, retryDelayMs }) {
  let last;
  for (let n = 1; n <= ATTEMPTS; n++) {
    let transient = false, wait = retryDelayMs * n;
    try {
      const r = await fetchImpl(url, { signal: AbortSignal.timeout(60000) });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
      last = `HTTP ${r.status}`;
      transient = r.status >= 500 || r.status === 429;
      const after = Number(r.headers?.get?.('retry-after'));
      if (transient && retryDelayMs > 0 && Number.isFinite(after) && after > 0) wait = Math.min(after, RETRY_AFTER_MAX_S) * 1000;
    } catch (e) { last = e.message; transient = true; }
    if (!transient) throw new Error(last);
    if (n < ATTEMPTS && wait > 0) await new Promise((res) => setTimeout(res, wait));
  }
  throw new Error(`${last}, đã thử ${ATTEMPTS} lần`);
}

export async function fetchSources(root, { check = false, fetchImpl = fetch, retryDelayMs = 2000 } = {}) {
  const problems = [], files = [];
  const { files: list = [] } = readSources(root);
  for (const f of list) {
    const dest = path.join(root, 'sut', 'downloads', f.path);
    const have = fs.existsSync(dest) ? sha256(fs.readFileSync(dest)) : null;
    if (have === f.sha256) { files.push({ path: f.path, sha256: have, status: 'có sẵn' }); continue; }
    if (check) { problems.push(`${f.path}: ${have ? `SHA-256 ${have} khác bản ghim ${f.sha256}` : 'chưa tải'} (node scripts/fetch_sources.mjs)`); continue; }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const tmp = `${dest}.part`;
    try {
      const buf = await download(f.url, { fetchImpl, retryDelayMs });
      fs.writeFileSync(tmp, buf);
      const got = sha256(buf);
      if (got !== f.sha256) { fs.rmSync(tmp, { force: true }); problems.push(`${f.path}: SHA-256 tải về ${got} khác bản ghim ${f.sha256} (đã xoá file tạm)`); continue; }
      fs.renameSync(tmp, dest);
      files.push({ path: f.path, sha256: got, status: 'đã tải' });
    } catch (e) {
      fs.rmSync(tmp, { force: true });
      problems.push(`${f.path}: không tải được (${e.message})`);
    }
  }
  return { ok: problems.length === 0, problems, files };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  if (args.some((a) => a !== '--check')) { console.error('Dùng: node scripts/fetch_sources.mjs [--check]'); process.exitCode = 2; } else {
    const r = await fetchSources(root, { check: args.includes('--check') });
    for (const f of r.files) console.log(`✅ ${f.path} ${f.status}`);
    for (const p of r.problems) console.log(`❌ ${p}`);
    console.log(`fetch_sources: ${r.files.length} file đúng SHA-256, ${r.problems.length} lỗi`);
    process.exitCode = r.ok ? 0 : 1;
  }
}
