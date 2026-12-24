// Custom reporter of node --test (run_tests.mjs passes it with --test-reporter): one JSON line per finished test and the
// final summary, read back by lib/nodetest.mjs parseReport. The failing frame inside the test file ("where") is kept
// so compare_draft.mjs can tell a failure at the same place from a failure somewhere else.
import { fileURLToPath } from 'node:url';

function where(err, file) {
  const stack = String(err?.cause?.stack ?? err?.stack ?? '');
  if (!file) return null;
  const f = file.startsWith('file:') ? fileURLToPath(file) : file;
  const want = f.replace(/\\/g, '/').toLowerCase();
  for (const line of stack.split('\n')) {
    let dec = line;
    try { dec = decodeURIComponent(line); } catch { /* keep the raw line */ }
    const norm = dec.replace(/file:\/\//g, '').replace(/\\/g, '/').toLowerCase();
    const i = norm.indexOf(`${want}:`);
    if (i < 0) continue;
    const m = /^:(\d+)/.exec(norm.slice(i + want.length));
    if (m) return `${f}:${m[1]}`;
  }
  return null;
}

export default async function* reporter(source) {
  for await (const ev of source) {
    if (ev.type === 'test:pass' || ev.type === 'test:fail') {
      const d = ev.data;
      const err = d.details?.error;
      yield `${JSON.stringify({
        type: ev.type, name: d.name, nesting: d.nesting, file: d.file, line: d.line, skip: d.skip, todo: d.todo,
        details: {
          type: d.details?.type, duration_ms: d.details?.duration_ms,
          error: err ? { name: err.cause?.name ?? err.name, code: err.cause?.code ?? err.code, failureType: err.failureType, message: String(err.cause?.message ?? err.message ?? '').slice(0, 2000), where: where(err, d.file) } : undefined,
        },
      })}\n`;
    } else if (ev.type === 'test:summary' && !ev.data.file) {
      yield `${JSON.stringify({ type: 'test:summary', counts: ev.data.counts, success: ev.data.success })}\n`;
    }
  }
}
