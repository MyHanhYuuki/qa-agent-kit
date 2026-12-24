// pair: A
// Pair A: petclinic-web (the real client.js of PetClinic 4.2.0, fetched by scripts/fetch_sources.mjs) -> api-gateway.
// Fields come from what the owner details page reads (OwnerDetailsPage.js template): id, names, address, city,
// telephone, pets[].id/name/birthDate/type.name, pets[].visits[].id/date/description (contract-plan.md IA-01, IA-02).
// QA_NC is set only by the child processes of tests/negative/example/ (NC-1 path, NC-3 extra field, NC-5 new content).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { request, requireObject, ApiError } from '../../../sut/downloads/vendor/client.js';
import { pactDir, ncCase } from '../../../scripts/lib/contract.mjs';

const { like, eachLike, integer, regex } = MatchersV3;
const DATE = '\\d{4}-\\d{2}-\\d{2}';
const DATETIME = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z';
const NC = ncCase();

const pact = new PactV3({ consumer: 'petclinic-web', provider: 'api-gateway', dir: pactDir(), logLevel: 'warn' });

test('TC-001 IA-01 owner details: owner with pets and visits', async () => {
  pact
    .given('owner 1 exists with a pet that has a visit')
    .uponReceiving('a request for owner 1 details')
    .withRequest({ method: 'GET', path: '/api/gateway/owners/1' })
    .willRespondWith({
      status: 200,
      headers: { 'Content-Type': regex('application/json.*', 'application/json') },
      body: {
        id: integer(1),
        firstName: like(NC === 'NC-5' ? 'Georgina' : 'George'),
        lastName: like('Franklin'),
        address: like('110 W. Liberty St.'),
        city: like('Madison'),
        telephone: like('6085551023'),
        ...(NC === 'NC-3' ? { email: like('owner@example.org') } : {}),
        pets: eachLike({
          id: integer(1),
          name: like('Leo'),
          birthDate: regex(DATETIME, '2010-09-07T00:00:00.000Z'),
          type: like({ name: 'cat' }),
          visits: eachLike({ id: integer(1), date: regex(DATE, '2013-01-01'), description: like('rabies shot') }),
        }),
      },
    });
  await pact.executeTest(async (mock) => {
    const path = NC === 'NC-1' ? '/api/gateway/owner/1' : '/api/gateway/owners/1';
    const owner = requireObject(await request(mock.url + path), 'Owner not found.');
    assert.equal(typeof owner.firstName, 'string');
    assert.ok(Array.isArray(owner.pets[0].visits));
  });
});

test('TC-002 IA-02 owner details: unknown owner -> 200 without body -> requireObject throws (Q1)', async () => {
  pact
    .given('owner 9999 does not exist')
    .uponReceiving('a request for a missing owner')
    .withRequest({ method: 'GET', path: '/api/gateway/owners/9999' })
    // Content-Length 0 pins the empty body: Pact does not compare a body the interaction does not declare, so a provider
    // answering {} would verify green while requireObject({}) does not throw (CDC-06, CC-13, LCDC-15).
    .willRespondWith({ status: 200, headers: { 'Content-Length': regex('^0$', '0') } });
  await pact.executeTest(async (mock) => {
    const payload = await request(mock.url + '/api/gateway/owners/9999');
    assert.equal(payload, null);
    assert.throws(() => requireObject(payload, 'Owner not found.'), (e) => e instanceof ApiError && e.status === null);
  });
});
