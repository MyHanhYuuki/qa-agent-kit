// Negative controls of the example feature (contract-plan.md section 4). Each case runs the real test in a child
// process with a mutation hook (QA_NC) and a temporary pact folder, and passes only when the child is red at the
// expected place (lib/nc.mjs). Nothing here touches the downloaded sources or the branch of the run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { URLS, target, negativeControl } from '../../../scripts/lib/contract.mjs';
import { ncVerdict } from '../../../scripts/lib/nc.mjs';
import { brokerClient } from '../../../scripts/lib/broker.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const CONSUMER_A = path.join(ROOT, 'tests', 'consumer', 'example', 'owner-details.pact.test.mjs');
const PROVIDER_A = path.join(ROOT, 'tests', 'provider', 'example', 'api-gateway.verify.test.mjs');
const PACT_A = 'petclinic-web-api-gateway.json';

function child(file, extra) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !['QA_PROPS_FILE', 'QA_PUBLISH', 'QA_PACT_URLS', 'NODE_TEST_CONTEXT'].includes(k) && !k.startsWith('QA_NC')));
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=spec', file], { cwd: ROOT, env: { ...env, ...extra }, encoding: 'utf8', timeout: 240000 });
  return { code: r.status, output: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'qa-nc-'));

test('TC-006 NC-1 consumer calls a wrong path: the consumer test turns red', { timeout: 240000 }, (t) => {
  const dir = tmpDir();
  try {
    const run = child(CONSUMER_A, { QA_NC: 'NC-1', QA_PACT_DIR: dir });
    const v = ncVerdict(run, { mustInclude: ['The following request was not expected', 'Path: /api/gateway/owner/1', '✖ TC-001'] });
    negativeControl(t, { case: 'NC-1', red: v.red, where: v.red ? 'request /api/gateway/owner/1 không khớp, TC-001 đỏ' : null });
    assert.ok(v.red, `${v.problems.join('; ')}\n${run.output.slice(-1500)}`);
    assert.match(run.output, /✔ TC-002/, 'the other interaction stays green');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('TC-007 NC-3 the pact asks for a field the provider does not return: verification is red at that field only', { timeout: 240000 }, (t) => {
  const dir = tmpDir();
  try {
    const gen = child(CONSUMER_A, { QA_NC: 'NC-3', QA_PACT_DIR: dir });
    assert.equal(gen.code, 0, `consumer with NC-3 must still pass (the mock returns the field):\n${gen.output.slice(-1500)}`);
    const run = child(PROVIDER_A, { QA_PACT_URLS: path.join(dir, PACT_A) });
    const v = ncVerdict(run, { mustInclude: ['missing the following keys: email'], failures: 1 });
    negativeControl(t, { case: 'NC-3', red: v.red, where: v.red ? '$ missing the following keys: email (1 tương tác)' : null });
    assert.ok(v.red, `${v.problems.join('; ')}\n${run.output.slice(-2000)}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('TC-008 NC-5 new pact content without verification: can-i-deploy says no; same content says yes', { timeout: 240000 }, async (t) => {
  const version = process.env.QA_CONSUMER_VERSION;
  const main = process.env.QA_PACT_DIR_MAIN;
  assert.ok(version && main && fs.existsSync(path.join(main, PACT_A)), 'NC-5 runs after the consumer and provider parts of run_tests.mjs (QA_CONSUMER_VERSION, QA_PACT_DIR_MAIN)');
  const broker = brokerClient(target(URLS.broker), fetch, { root: ROOT });
  const env = process.env.QA_DEPLOY_ENVIRONMENT || 'production';
  const dir = tmpDir();
  try {
    const gen = child(CONSUMER_A, { QA_NC: 'NC-5', QA_PACT_DIR: dir });
    assert.equal(gen.code, 0, gen.output.slice(-1500));
    const changed = fs.readFileSync(path.join(dir, PACT_A), 'utf8');
    const same = fs.readFileSync(path.join(main, PACT_A), 'utf8');
    assert.notEqual(changed, same);
    await broker.publish({ pacticipant: 'petclinic-web', version: `${version}-nc5`, branch: 'nc-5', pacts: [{ consumer: 'petclinic-web', provider: 'api-gateway', content: changed }] });
    const no = await broker.canIDeploy({ pacticipant: 'petclinic-web', version: `${version}-nc5`, environment: env });
    await broker.publish({ pacticipant: 'petclinic-web', version: `${version}-nc5-same`, branch: 'nc-5-same', pacts: [{ consumer: 'petclinic-web', provider: 'api-gateway', content: same }] });
    const yes = await broker.canIDeploy({ pacticipant: 'petclinic-web', version: `${version}-nc5-same`, environment: env });
    const red = !no.deployable && yes.deployable;
    negativeControl(t, { case: 'NC-5', red, where: red ? 'can-i-deploy: nội dung đổi không, cùng nội dung có' : null });
    assert.equal(no.deployable, false, `changed content must not be deployable: ${no.reason}`);
    assert.equal(yes.deployable, true, `control: same content inherits the verification: ${yes.reason}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
