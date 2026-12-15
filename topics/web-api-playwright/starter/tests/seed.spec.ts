import { test, expect } from './fixtures';

/**
 * Smoke check + seed for Playwright MCP (planner_setup_page): the web under test answers at baseURL.
 * Step 0 adds one check of an element unique to the system's home page, so a wrong BASE_URL fails here (C-02).
 */
test('seed: web under test is reachable @smoke', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok(), 'trang chủ trả mã 2xx').toBeTruthy();
});
