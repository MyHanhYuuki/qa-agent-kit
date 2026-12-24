// pair: B
// Pair B: api-gateway -> visits-service, written by hand from the Java client of PetClinic 4.2.0 (no Java runs here):
// the contract describes what VisitsServiceClient expects; a change of the Java code does not turn this test red
// (contract-plan.md section 1, limit of pair B). File and line refer to the files of sut/sources.json (kind java-ref).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { pactDir } from '../../../scripts/lib/contract.mjs';

const { like, eachLike, integer, regex } = MatchersV3;
const pact = new PactV3({ consumer: 'api-gateway', provider: 'visits-service', dir: pactDir(), logLevel: 'warn' });

/** Model of VisitsServiceClient.getVisitsForPets: GET pets/visits?petId=<ids joined by ","> and read Visits.items. */
async function getVisitsForPets(base, petIds) {
  const r = await fetch(`${base}/pets/visits?petId=${petIds.join(',')}`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

test('TC-003 IB-01 visits of several pets in one call', async () => {
  // VisitsServiceClient.java:45 .uri(hostname + "pets/visits?petId={petId}", joinIds(petIds)); ids joined by "," (line 51)
  // Visits.java:26 record Visits(List<VisitDetails> items); VisitDetails.java:21 id, petId, date (String), description
  pact
    .given('pets 7 and 8 have visits')
    .uponReceiving('a request for the visits of pets 7 and 8')
    .withRequest({ method: 'GET', path: '/pets/visits', query: { petId: '7,8' } })
    .willRespondWith({
      status: 200,
      headers: { 'Content-Type': regex('application/json.*', 'application/json') },
      body: {
        items: eachLike({ id: integer(1), petId: integer(8), date: regex('\\d{4}-\\d{2}-\\d{2}', '2013-01-01'), description: like('rabies shot') }),
      },
    });
  await pact.executeTest(async (mock) => {
    const visits = await getVisitsForPets(mock.url, [7, 8]);
    assert.ok(Array.isArray(visits.items));
    assert.equal(typeof visits.items[0].petId, 'number');
  });
});
