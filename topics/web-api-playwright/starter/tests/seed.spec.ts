import { test, expect } from './fixtures';

/**
 * Smoke check + seed for Playwright MCP (planner_setup_page): the web under test answers at baseURL.
 * Step 0 adds one check of an element unique to the system's home page, so a wrong BASE_URL fails here (C-02).
 */
test('seed: web under test is reachable @smoke', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok(), 'trang chủ trả mã 2xx').toBeTruthy();
});

/**
 * The test id attribute (testIdAttribute in playwright.config.ts, setup-env row "Thuộc tính test id") matches the
 * system: at least one element of the home page carries it. A wrong attribute fails here at step 0, not as a locator
 * timeout during exploration (PW-12). Step 0 may replace the pattern with the test id of a known home-page element;
 * a system without test ids records "không có" in setup-env and deletes this test.
 */
test('seed: test id attribute is found on the home page @smoke', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId(/./), 'có phần tử mang thuộc tính test id của playwright.config.ts (testIdAttribute)').not.toHaveCount(0);
});
