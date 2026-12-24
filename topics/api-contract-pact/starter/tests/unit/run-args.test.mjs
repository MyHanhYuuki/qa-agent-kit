// Flags of run_tests.mjs and the stop before any work (exit 2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, partsToRun } from '../../scripts/run_tests.mjs';

test('run_tests: exactly one of --draft / --official; --part only with --draft; unknown flag refused', () => {
  assert.deepEqual(parseArgs(['example', '--draft']).mode, 'draft');
  assert.deepEqual(parseArgs(['example', '--official']).mode, 'official');
  for (const bad of [['example'], ['example', '--draft', '--official'], ['--draft'], ['example', '--official', '--part=consumer'], ['example', '--draft', '--part=x'], ['example', '--draft', '--fast']]) {
    assert.throws(() => parseArgs(bad), /./, bad.join(' '));
  }
});

test('run_tests: parts and their dependencies (provider needs consumer; negative needs consumer and provider)', () => {
  assert.deepEqual(partsToRun(null), ['consumer', 'provider', 'negative', 'resilience']);
  assert.deepEqual(partsToRun('consumer'), ['consumer']);
  assert.deepEqual(partsToRun('provider'), ['consumer', 'provider']);
  assert.deepEqual(partsToRun('negative'), ['consumer', 'provider', 'negative']);
  assert.deepEqual(partsToRun('resilience'), ['resilience']);
});
