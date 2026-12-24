// compare_draft, build_rtm (with the Bug column of defects.md), report parsing, code hash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { compare, main as compareMain } from '../../scripts/compare_draft.mjs';
import { build, defects } from '../../scripts/build_rtm.mjs';
import { codeHash } from '../../scripts/lib/record.mjs';
import { parseReport } from '../../scripts/lib/nodetest.mjs';
import { tmpProject, write, copyFixtureFeature } from './helpers.mjs';

const T = (part, name, outcome, extra = {}) => ({ part, name, file: `tests/${part}/example/x.test.mjs`, tc: name.match(/TC-\d{3}/g) ?? [], outcome, ...extra });
const run = (id, mode, tests, extra = {}) => ({ run_id: id, mode, feature: 'example', outcome: tests.some((t) => t.outcome === 'failed') ? 'failed' : 'passed', valid: true, code_hash: 'h', tests, ...extra });

test('compare_draft: same tests and outcomes -> no problem; outcome changed, test missing, other failure place -> problems', () => {
  const off = run('run-20261224T010000Z', 'official', [T('consumer', 'TC-001 a', 'passed'), T('provider', 'TC-004 v', 'failed', { where: 'tests/provider/example/x.test.mjs:10', error: 'Error' })]);
  const same = run('run-20261224T020000Z', 'draft', [T('consumer', 'TC-001 a', 'passed'), T('provider', 'TC-004 v', 'failed', { where: 'tests\\provider\\example\\x.test.mjs:10', error: 'Error' })]);
  assert.deepEqual(compare(same, off), []);
  const fixed = run('run-20261224T020000Z', 'draft', [T('consumer', 'TC-001 a', 'passed'), T('provider', 'TC-004 v', 'passed')]);
  assert.equal(compare(fixed, off).length, 1);
  const other = run('run-20261224T020000Z', 'draft', [T('consumer', 'TC-001 a', 'passed'), T('provider', 'TC-004 v', 'failed', { where: 'tests/provider/example/x.test.mjs:20', error: 'Error' })]);
  assert.match(compare(other, off)[0], /chỗ khác/);
  const less = run('run-20261224T020000Z', 'draft', [T('consumer', 'TC-001 a', 'passed')]);
  assert.match(compare(less, off).join('\n'), /thiếu ở lần nháp/);
  const old = run('run-20261224T000000Z', 'draft', same.tests);
  assert.match(compare(old, off)[0], /cũ hơn/);
  const invalid = { ...same, outcome: 'run-error', valid: false };
  assert.match(compare(invalid, off)[0], /không hợp lệ/);
  assert.equal(compare(run('run-1', 'draft', [T('consumer', 'TC-001 a', 'failed')]), null).length, 1, 'no official run: the draft must pass');
});

test('compare_draft: negative controls recorded in the official run must be recorded again', () => {
  const nc = { negative_control: [{ case: 'NC-3', red: true, where: 'missing the following keys: email' }] };
  const off = run('run-20261224T010000Z', 'official', [T('negative', 'TC-007 NC-3', 'passed', { properties: nc })]);
  const lost = run('run-20261224T020000Z', 'draft', [T('negative', 'TC-007 NC-3', 'passed', { properties: {} })]);
  assert.match(compare(lost, off).join('\n'), /NC-3/);
});

test('compare_draft main: wrong input 2, no draft 2, draft of another code 1', () => {
  const p = tmpProject({ 'package.json': '{}' });
  try {
    assert.equal(compareMain([], p.root), 2);
    assert.equal(compareMain(['example'], p.root), 2);
    copyFixtureFeature(p.root);
    assert.equal(compareMain(['example'], p.root), 2);
    write(p.root, 'test-results/contract-draft/example/run-20261224T020000Z.json', JSON.stringify(run('run-20261224T020000Z', 'draft', [T('consumer', 'TC-001 a', 'passed')], { code_hash: 'other' })));
    assert.equal(compareMain(['example'], p.root), 1);
    write(p.root, 'test-results/contract-draft/example/run-20261224T030000Z.json', JSON.stringify(run('run-20261224T030000Z', 'draft', [T('consumer', 'TC-001 a', 'passed')], { code_hash: codeHash(p.root), parts: ['consumer', 'provider', 'negative', 'resilience'] })));
    assert.equal(compareMain(['example'], p.root), 0);
  } finally { p.cleanup(); }
});

test('build_rtm: only valid official runs of the current code count; worst status wins; Bug column from defects.md', () => {
  const p = tmpProject({ 'package.json': '{}' });
  try {
    copyFixtureFeature(p.root);
    const h = codeHash(p.root);
    write(p.root, 'qa-runs/example/run-results/run-20261224T010000Z.json', JSON.stringify(run('run-20261224T010000Z', 'official', [T('consumer', 'TC-001 a', 'passed'), T('consumer', 'TC-002 b', 'passed'), T('resilience', 'TC-009 RS-2', 'passed', { properties: { x_of_n: [{ x: 2, n: 2, what: 'visits rỗng' }] } })], { code_hash: h })));
    write(p.root, 'qa-runs/example/run-results/run-20261224T020000Z.json', JSON.stringify(run('run-20261224T020000Z', 'official', [T('consumer', 'TC-002 b', 'failed')], { code_hash: h })));
    write(p.root, 'qa-runs/example/run-results/run-20261224T030000Z.json', JSON.stringify(run('run-20261224T030000Z', 'official', [T('consumer', 'TC-003 c', 'passed')], { code_hash: h, outcome: 'invalid-env', valid: false })));
    write(p.root, 'qa-runs/example/run-results/run-20261224T040000Z.json', JSON.stringify(run('run-20261224T040000Z', 'official', [T('provider', 'TC-004 d', 'passed')], { code_hash: 'old' })));
    write(p.root, 'qa-runs/example/defects.md', '# Bug\n\n| Bug | Tiêu đề | TC | AC | Trạng thái |\n|---|---|---|---|---|\n| BUG-01 | owner thiếu | TC-002 | AC-2 | Open |\n| BUG-02 | không TC | | AC-5 | New |\n');
    const { res, warns } = build(p.root, 'example');
    assert.equal(res['TC-001'].status, 'Passed');
    assert.equal(res['TC-002'].status, 'Failed');
    assert.equal(res['TC-003'], undefined, 'invalid run ignored');
    assert.equal(res['TC-004'].status, 'Hết hiệu lực');
    assert.equal(res['TC-009'].x_of_n, '2/2 visits rỗng');
    const md = fs.readFileSync(path.join(p.root, 'qa-runs/example/rtm.md'), 'utf8');
    assert.match(md, /\| AC-2 \| TC-002, TC-004 \| Failed, Hết hiệu lực \| Không đạt \| BUG-01 \(Open\) \|/);
    assert.match(md, /BUG-02 \(New\)/);
    assert.ok(warns.some((w) => w.includes('BUG-02')));
    assert.deepEqual(defects(path.join(p.root, 'nothing.md')), null);
  } finally { p.cleanup(); }
});

test('parseReport: tests and summary from the JSON lines of the reporter; outcome of todo, skip, fail', () => {
  const lines = [
    { type: 'test:pass', name: 'TC-001 a', nesting: 0, file: '/p/tests/consumer/example/a.test.mjs', line: 3, details: { type: 'test', duration_ms: 5 } },
    { type: 'test:pass', name: 'TC-002 b', nesting: 0, file: '/p/tests/consumer/example/a.test.mjs', line: 4, todo: 'not concluded', details: { type: 'test' } },
    { type: 'test:pass', name: 'TC-003 c', nesting: 0, file: '/p/tests/consumer/example/a.test.mjs', line: 5, skip: true, details: { type: 'test' } },
    { type: 'test:fail', name: 'TC-004 d', nesting: 0, file: '/p/tests/consumer/example/a.test.mjs', line: 6, details: { type: 'test', error: { message: 'boom', where: '/p/tests/consumer/example/a.test.mjs:7', name: 'AssertionError' } } },
    { type: 'test:pass', name: 'suite', nesting: 0, details: { type: 'suite' } },
    { type: 'test:summary', counts: { tests: 4, passed: 1, failed: 1, cancelled: 0, skipped: 1, todo: 1 } },
  ].map((x) => JSON.stringify(x)).join('\n');
  const r = parseReport(lines, '/p');
  assert.deepEqual(r.tests.map((t) => t.outcome), ['passed', 'todo', 'skipped', 'failed']);
  assert.equal(r.tests[3].where, 'tests/consumer/example/a.test.mjs:7');
  assert.equal(r.tests[0].file, 'tests/consumer/example/a.test.mjs');
  assert.deepEqual(r.tests[0].tc, ['TC-001']);
  assert.equal(r.summary.tests, 4);
});
