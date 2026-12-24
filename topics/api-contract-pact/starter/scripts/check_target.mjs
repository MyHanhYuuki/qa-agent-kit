#!/usr/bin/env node
// Target check of the contract topic (C-47): every script and test that sends a request checks its target here first.
// Adapted from the performance-k6 starter (scripts/check-target.mjs); changed: only loopback targets are accepted in
// qa-targets.json (the whole stack of this topic runs locally, every port binds 127.0.0.1).
// A target is `scheme://host:port` (default port filled in); the list is "targets" of qa-targets.json
// (QA_ALLOWED_TARGETS overrides); localhost, 127.0.0.1 and [::1] are one machine unless "loopbackAliases" is false.
// Usage:
//   node scripts/check_target.mjs <url> [<url> ...]   exit 0 when every URL is allowed, 1 when one is not, 2 on bad input
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARGETS_FILE = 'qa-targets.json';
const DEFAULT_PORT = { 'http:': '80', 'https:': '443' };
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

/** `scheme://host:port` of an absolute http(s) URL, or null. */
export function targetKey(url, loopbackAliases = true) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!DEFAULT_PORT[u.protocol]) return null;
  const host = u.hostname.toLowerCase();
  return `${u.protocol}//${loopbackAliases && LOOPBACK.has(host) ? 'loopback' : host}:${u.port || DEFAULT_PORT[u.protocol]}`;
}

/** Approved targets of the project (root = project root). Every target must be a loopback address. */
export function loadTargets(root = process.cwd(), env = process.env) {
  const file = path.join(root, TARGETS_FILE);
  const json = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const fromEnv = (env.QA_ALLOWED_TARGETS ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const raw = fromEnv.length ? fromEnv : (json.targets ?? []).map((t, i) => {
    if (!t || typeof t.origin !== 'string') throw new Error(`${TARGETS_FILE}: targets[${i}] sai dạng, cần { "origin": "http://127.0.0.1:<cổng>" } (C-47)`);
    return t.origin;
  });
  for (const o of raw) {
    if (targetKey(o) === null) throw new Error(`${TARGETS_FILE}: đích "${o}" sai dạng, cần "http://127.0.0.1:<cổng>" (C-47)`);
    if (!LOOPBACK.has(new URL(o).hostname.toLowerCase())) throw new Error(`${TARGETS_FILE}: đích "${o}" không phải 127.0.0.1: bộ của topic chỉ chạy cục bộ (C-47)`);
  }
  return { targets: raw, loopbackAliases: json.loopbackAliases !== false };
}

export function isAllowed(url, cfg = loadTargets()) {
  const key = targetKey(url, cfg.loopbackAliases);
  return key !== null && cfg.targets.some((t) => targetKey(t, cfg.loopbackAliases) === key);
}

export function assertAllowed(url, cfg = loadTargets()) {
  if (!cfg.targets.length) throw new Error(`Danh sách đích trống: ghi "targets" của ${TARGETS_FILE} sau HITL #0 (C-47)`);
  if (!isAllowed(url, cfg)) throw new Error(`Đích ngoài danh sách được phép (C-47): ${url}. Được phép: ${cfg.targets.join(', ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const urls = process.argv.slice(2);
  if (!urls.length) {
    console.error('Cần ít nhất một URL: node scripts/check_target.mjs <url> [...]');
    process.exitCode = 2;
  } else {
    let cfg;
    try {
      cfg = loadTargets();
    } catch (e) {
      console.error(e.message);
      process.exitCode = 2;
    }
    if (cfg) {
      let bad = 0;
      for (const u of urls) {
        const ok = cfg.targets.length > 0 && isAllowed(u, cfg);
        if (!ok) bad++;
        console.log(`${ok ? 'được phép' : 'CHẶN'}  ${u}`);
      }
      if (!cfg.targets.length) console.error(`Danh sách đích trống (${TARGETS_FILE})`);
      process.exitCode = bad ? 1 : 0;
    }
  }
}
