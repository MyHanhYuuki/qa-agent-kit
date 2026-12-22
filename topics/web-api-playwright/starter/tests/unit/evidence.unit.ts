import { test, expect } from '@playwright/test';
import { maskSecrets } from '../utils/evidence';

/*
 * maskSecrets of tests/utils/evidence.ts (PW-26): evidence is committed, so no secret value may reach it.
 * Pure logic, no browser, no request. Run: npm run test:unit
 */
const SECRET = 'S3cr3tValue';

test.describe('maskSecrets', () => {
  test('JWT-like values are masked wherever they are', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl';
    expect(maskSecrets(`{"note":"${jwt}"}`)).toBe('{"note":"***"}');
  });

  test('JSON values of secret-named keys are masked', () => {
    for (const key of ['token', 'accessToken', 'refresh_token', 'password', 'passwordRepeat', 'passwd', 'clientSecret', 'apiKey', 'api_key', 'x-api-key', 'sessionId', 'Set-Cookie', 'cookie', 'Authorization']) {
      const out = maskSecrets(`{"${key}": "${SECRET}", "id": 7}`);
      expect(out, key).not.toContain(SECRET);
      expect(out, key).toContain('"id": 7');
    }
  });

  test('an escaped quote inside the value does not leak the rest', () => {
    const out = maskSecrets(String.raw`{"password":"ab\"${SECRET}","user":"demo"}`);
    expect(out).not.toContain(SECRET);
    expect(out).toContain('"user":"demo"');
  });

  test('form and query pairs are masked', () => {
    const out = maskSecrets(`grant_type=password&access_token=${SECRET}&password=${SECRET}2&user=demo`);
    expect(out).not.toContain(SECRET);
    expect(out).toContain('grant_type=password');
    expect(out).toContain('user=demo');
    expect(maskSecrets(`/callback?session_id=${SECRET}#top`)).toBe('/callback?session_id=***#top');
  });

  test('cookie and authorization header lines are masked', () => {
    const out = maskSecrets(`Set-Cookie: sid=${SECRET}; Path=/; HttpOnly\nAuthorization: Bearer ${SECRET}\nContent-Type: text/plain`);
    expect(out).not.toContain(SECRET);
    expect(out).toContain('Content-Type: text/plain');
  });

  test('values of other keys stay readable', () => {
    const body = '{"id":12,"name":"Demo item","status":"active"}';
    expect(maskSecrets(body)).toBe(body);
  });
});
