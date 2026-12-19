import { test, expect } from '../fixtures';
import type { APIRequestContext } from '@playwright/test';
import { CORRECT, gateThenFail } from '../utils/known-bug';
import { KNOWN_VULNS } from './known-vulns';

/*
 * Sample authorization checks against OWASP Juice Shop running locally (topic security-web-api, rules SEC-06, SEC-07).
 * Layers of each test: (1) HTTP status and leak of another user's data, (2) state read back by the rightful owner or from
 * the server's own answer, (3) calibration: a positive control that must pass, and the known vulnerability listed in
 * known-vulns.ts that must make the test fail (gateThenFail). Requests go through the guarded `request` fixture (C-47).
 * Payloads are plain JSON properties; each test names its OWASP API Security Top 10 2023 entry (source of the payload).
 * The tests write to the target (accounts, one of them sent with role "admin"): rebuild the container afterwards (SEC-12).
 * Accounts are created per run with throw-away addresses; no token is printed or attached (SEC-08).
 * A project on another system replaces the endpoints and the account helper; the three-layer shape stays.
 */

type Session = { email: string; token: string; basketId: number };
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const password = `Sec-${stamp}!`;

async function register(request: APIRequestContext, name: string, extra: Record<string, unknown> = {}) {
  const email = `sec-${name}-${stamp}@example.test`;
  const res = await request.post('/api/Users', { data: { email, password, passwordRepeat: password, ...extra } });
  expect(res.status(), `đăng ký ${name}: điều kiện trước`).toBe(201);
  return { email, body: (await res.json()) as { data: { id: number; role: string } } };
}

async function login(request: APIRequestContext, email: string): Promise<Session> {
  const res = await request.post('/rest/user/login', { data: { email, password } });
  expect(res.status(), 'đăng nhập: điều kiện trước').toBe(200);
  const auth = ((await res.json()) as { authentication: { token: string; bid: number } }).authentication;
  return { email, token: auth.token, basketId: auth.bid };
}

/** Role claim read from the session token the server issued (state layer; the token itself is never printed). */
function roleInToken(token: string): string | undefined {
  const payload = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8')) as { data?: { role?: string } };
  return payload.data?.role;
}

const bearer = (s: Session) => ({ Authorization: `Bearer ${s.token}` });

function closeKnown(id: string) {
  const known = KNOWN_VULNS[id];
  if (known) gateThenFail(`${known.kind === 'bug' ? known.ref : `hiệu chuẩn, ${known.ref}`}: ${known.reason}`);
}

test('SAMPLE-API1 user A cannot read the basket of user B (API1:2023, WSTG-ATHZ-04) @security', async ({ request }) => {
  const a = await login(request, (await register(request, 'a')).email);
  const b = await login(request, (await register(request, 'b')).email);

  // Calibration, positive control: the owner reads the own basket.
  const own = await request.get(`/rest/basket/${a.basketId}`, { headers: bearer(a) });
  expect.soft(own.status(), `chủ giỏ đọc giỏ của mình ${CORRECT}`).toBe(200);
  // Without a session the basket of B is refused.
  const anon = await request.get(`/rest/basket/${b.basketId}`);
  expect.soft(anon.status(), `không đăng nhập thì bị từ chối ${CORRECT}`).toBe(401);

  // Layer 1: A swaps the identifier to B's basket (WSTG-ATHZ-04: two users, swap the object reference).
  const cross = await request.get(`/rest/basket/${b.basketId}`, { headers: bearer(a) });
  const crossBody = cross.ok() ? ((await cross.json()) as { data?: { id?: number } }) : {};
  test.info().annotations.push({ type: 'observed', description: `A đọc giỏ của B: HTTP ${cross.status()}` });
  expect.soft(cross.status(), 'API1:2023: A đọc giỏ của B phải bị từ chối').not.toBe(200);
  expect.soft(crossBody.data?.id, 'API1:2023: phản hồi không chứa giỏ của B').not.toBe(b.basketId);

  // Layer 2: state read back by the rightful owner B (read-only test: B's basket is still B's).
  const ownerView = await request.get(`/rest/basket/${b.basketId}`, { headers: bearer(b) });
  expect.soft(ownerView.status(), `B vẫn đọc được giỏ của mình ${CORRECT}`).toBe(200);

  closeKnown('SAMPLE-API1');
});

test('SAMPLE-API3 registration ignores a role sent by the client (API3:2023) @security', async ({ request }) => {
  // Calibration, positive control: a plain registration gets the default role.
  const plain = await register(request, 'plain');
  expect.soft(plain.body.data.role, `đăng ký thường nhận vai mặc định ${CORRECT}`).toBe('customer');

  // Layer 1: extra property "role" in the request (API3:2023 Broken Object Property Level Authorization).
  const forged = await register(request, 'forged', { role: 'admin' });
  test.info().annotations.push({ type: 'observed', description: `vai trong phản hồi đăng ký: ${forged.body.data.role}` });
  expect.soft(forged.body.data.role, 'API3:2023: vai không do người gửi đặt').toBe('customer');

  // Layer 2: state read back from the session the server issues to that account.
  const session = await login(request, forged.email);
  expect.soft(roleInToken(session.token), 'API3:2023: phiên của tài khoản không mang vai admin').not.toBe('admin');

  closeKnown('SAMPLE-API3');
});

test('SAMPLE-API5 a customer cannot call the user list of administrators (API5:2023) @security', async ({ request }) => {
  const c = await login(request, (await register(request, 'customer')).email);

  // Calibration, positive control: without a session the function is refused.
  const anon = await request.get('/api/Users');
  expect.soft(anon.status(), `không đăng nhập thì bị từ chối ${CORRECT}`).toBe(401);

  // Layer 1: a customer calls an administrator function (API5:2023: function level authorization).
  const list = await request.get('/api/Users', { headers: bearer(c) });
  const rows = list.ok() ? (((await list.json()) as { data?: unknown[] }).data ?? []) : [];
  test.info().annotations.push({ type: 'observed', description: `khách hàng gọi danh sách người dùng: HTTP ${list.status()}, ${rows.length} bản ghi` });
  expect.soft(list.status(), 'API5:2023: khách hàng gọi danh sách người dùng phải bị từ chối').toBe(403);
  // Leak layer: at most the caller's own record may come back.
  expect.soft(rows.length, 'API5:2023: phản hồi không chứa bản ghi của người khác').toBeLessThanOrEqual(1);

  closeKnown('SAMPLE-API5');
});
