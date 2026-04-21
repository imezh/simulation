import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

const routes = ['/workflows', '/simulations', '/constants', '/experiments', '/data'];

for (const route of routes) {
  test(`route ${route} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    // No "Unexpected Application Error!" banner
    const bannerVisible = await page
      .getByText('Unexpected Application Error!')
      .isVisible()
      .catch(() => false);

    expect(bannerVisible, `route ${route} shows ErrorBoundary`).toBe(false);

    const runtimeErrors = [...errors, ...pageErrors].filter(
      (e) => !e.includes('[vite]') && !e.includes('Download the React DevTools'),
    );
    expect(runtimeErrors, `console/page errors on ${route}`).toEqual([]);
  });
}

test('credit card workflow canvas renders nodes', async ({ page }) => {
  await page.goto('/workflows');
  await page.waitForTimeout(1500);
  const nodes = await page.locator('.react-flow__node').count();
  expect(nodes).toBeGreaterThan(0);
});
