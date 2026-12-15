/**
 * Allowed targets (C-47): tests reach only the hosts approved at HITL #0.
 * Source: intake.md "Đích được phép" → setup-env row "Danh sách đích được phép" → QA_ALLOWED_HOSTS in .env / CI secrets
 * (comma-separated host names, exact match, e.g. `www.saucedemo.com,restful-booker.herokuapp.com`).
 * playwright.config.ts calls assertTargets() on every base URL, so no run starts against a host outside the list;
 * the page fixture (tests/fixtures/index.ts) aborts navigations and writes (non-GET) to other hosts.
 */
export function allowedHosts(): string[] {
  return (process.env.QA_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/** True when `url` is relative / not http(s), or its host is in the list. */
export function isAllowedUrl(url: string, hosts: string[] = allowedHosts()): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return true; // relative URL: resolved against an already checked baseURL
  }
  if (!/^(https?|wss?):$/.test(parsed.protocol)) return true; // data:, blob:, about:
  return hosts.includes(parsed.hostname.toLowerCase());
}

/** Throws before any test runs when the list is empty or a base URL points outside it. */
export function assertTargets(urls: (string | undefined)[]): void {
  const hosts = allowedHosts();
  if (!hosts.length) {
    throw new Error('QA_ALLOWED_HOSTS trống: chép danh sách đích được phép từ phiếu setup-env vào .env (C-47).');
  }
  const bad = urls.filter((u): u is string => !!u && !isAllowedUrl(u, hosts));
  if (bad.length) {
    throw new Error(`Host ngoài danh sách đích được phép (C-47): ${bad.join(', ')}. Được phép: ${hosts.join(', ')}`);
  }
}
