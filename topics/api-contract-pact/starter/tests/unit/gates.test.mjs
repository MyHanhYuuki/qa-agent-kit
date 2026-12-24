// Gate labels of HITL #0, #1, #2 (same forms as the database topic): dated, merged HITL #0, delegated with the table
// "Cổng ủy quyền" of q-and-a.md; files not committed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { filled, delegated, written, delegationRows, gateIssues, uncommitted, GATES } from '../../scripts/lib/gates.mjs';
import { tmpProject, copyFixtureFeature, write } from './helpers.mjs';

const TODAY = '2026-12-24';
const setLabel = (root, file, name, value) => {
  const p = path.join(root, 'qa-runs', 'example', file);
  const text = fs.readFileSync(p, 'utf8').replace(new RegExp(`^- \\*\\*${name}\\*\\*:.*$`, 'm'), `- **${name}**: ${value}`);
  fs.writeFileSync(p, text);
};
const fillAll = (root) => { for (const [f, n] of GATES) setLabel(root, f, n, '2026-12-20, trưởng nhóm QA'); };
const TABLE = (rows) => `\n## Cổng ủy quyền\n\n| Cổng | Người được ủy quyền | Ngày ủy quyền | Ngày xác nhận |\n|---|---|---|---|\n${rows.join('\n')}\n`;

test('gates: HITL #2 lives in contract-plan.md', () => {
  assert.deepEqual(GATES.map((g) => g[0]), ['intake.md', 'q-and-a.md', 'contract-plan.md']);
});

test('gates: dated form, merged HITL #0 only for HITL #0', () => {
  assert.equal(filled('- **Chốt HITL #0**: gộp HITL #1, 2026-12-20, trưởng nhóm QA', TODAY), true);
  assert.equal(filled('- **Chốt HITL #1**: gộp HITL #1, 2026-12-20, trưởng nhóm QA', TODAY), false);
  assert.equal(filled('- **Chốt HITL #1**: 2026-02-30, trưởng nhóm QA', TODAY), false, 'not a real date');
  assert.equal(filled('- **Chốt HITL #1**: 2026-12-20, TBD', TODAY), false);
  assert.equal(filled(null, TODAY), false);
});

test('gates: all filled -> no issue; one missing -> one issue', () => {
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    fillAll(p.root);
    assert.deepEqual(gateIssues(p.root, 'example', TODAY), []);
    setLabel(p.root, 'contract-plan.md', 'Chốt HITL #2', '<ngày, người duyệt>');
    const issues = gateIssues(p.root, 'example', TODAY);
    assert.equal(issues.length, 1);
    assert.match(issues[0], /contract-plan\.md/);
  } finally { p.cleanup(); }
});

test('gates: delegated label needs the row of the gate in the first table under "## Cổng ủy quyền" with the same agent and a real date', () => {
  const p = tmpProject({});
  try {
    copyFixtureFeature(p.root);
    fillAll(p.root);
    setLabel(p.root, 'contract-plan.md', 'Chốt HITL #2', 'ủy quyền cho qa-reviewer, xem bảng Cổng ủy quyền ở q-and-a.md');
    const qa = path.join(p.root, 'qa-runs', 'example', 'q-and-a.md');
    const base = fs.readFileSync(qa, 'utf8');
    assert.equal(gateIssues(p.root, 'example', TODAY).length, 1, 'no table');
    fs.writeFileSync(qa, base + TABLE(['| HITL #2 | qa-reviewer | 2026-12-21 | |']));
    assert.deepEqual(gateIssues(p.root, 'example', TODAY), []);
    fs.writeFileSync(qa, base + TABLE(['| HITL #2 | test-design | 2026-12-21 | |']));
    assert.match(gateIssues(p.root, 'example', TODAY)[0], /test-design/);
    fs.writeFileSync(qa, base + TABLE(['| HITL #2 (bổ sung 1) | qa-reviewer | 2026-12-21 | |']));
    assert.equal(gateIssues(p.root, 'example', TODAY).length, 1, 'a later addition does not open the gate');
    fs.writeFileSync(qa, base + '\n<!--' + TABLE(['| HITL #2 | qa-reviewer | 2026-12-21 | |']) + '-->\n');
    assert.equal(gateIssues(p.root, 'example', TODAY).length, 1, 'table in a comment is not read');
    fs.writeFileSync(qa, base + '\n## Khác\n\n| Cổng | Người được ủy quyền | Ngày ủy quyền |\n|---|---|---|\n| HITL #2 | qa-reviewer | 2026-12-21 |\n');
    assert.equal(gateIssues(p.root, 'example', TODAY).length, 1, 'table under another heading is not read');
    fs.writeFileSync(qa, base + TABLE(['| HITL #2 | qa-reviewer | 2026-12-31 | |']));
    assert.equal(gateIssues(p.root, 'example', TODAY).length, 1, 'date after today');
  } finally { p.cleanup(); }
});

test('gates: delegated with a negation is refused; written() accepts both forms', () => {
  assert.equal(delegated('- **Chốt HITL #2**: ủy quyền cho qa-reviewer, xem bảng Cổng ủy quyền, chưa xác nhận'), null);
  assert.equal(delegated('- **Chốt HITL #2**: uỷ quyền cho `qa-reviewer`, xem bảng Cổng uỷ quyền'), 'qa-reviewer');
  assert.equal(written('- **Chốt HITL #2**: 2026-12-20, A'), true);
  const p = tmpProject({ 'q.md': TABLE(['| HITL #1 | executor-pact | 2026-12-20 | |']) });
  try { assert.deepEqual(delegationRows(path.join(p.root, 'q.md')), { 'HITL #1': ['executor-pact', '2026-12-20'] }); } finally { p.cleanup(); }
});

const HAS_GIT = spawnSync('git', ['--version']).status === 0;

test('uncommitted: a folder that is not a git repo counts as unclean; untracked and modified files are listed', { skip: !HAS_GIT && 'git không có trên máy (ảnh Node slim)' }, () => {
  const p = tmpProject({ 'a.txt': 'a\n' });
  try {
    assert.deepEqual(uncommitted(p.root, ['a.txt']), ['(không phải repo git)']);
    const git = (...a) => spawnSync('git', ['-C', p.root, ...a], { encoding: 'utf8' });
    git('init', '-q');
    git('-c', 'user.email=qa@example.com', '-c', 'user.name=qa', 'commit', '-q', '--allow-empty', '-m', 'x');
    assert.deepEqual(uncommitted(p.root, ['a.txt']), ['a.txt']);
    git('add', 'a.txt');
    git('-c', 'user.email=qa@example.com', '-c', 'user.name=qa', 'commit', '-q', '-m', 'a');
    assert.deepEqual(uncommitted(p.root, ['a.txt']), []);
    write(p.root, 'a.txt', 'b\n');
    assert.deepEqual(uncommitted(p.root, ['a.txt']), ['a.txt']);
  } finally { p.cleanup(); }
});
