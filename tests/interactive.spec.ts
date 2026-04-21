import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('workflows: click node opens settings panel', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  const firstNodeLabel = await page.locator('.react-flow__node').first().textContent();
  await page.locator('.react-flow__node').first().click();

  // Settings panel adds a side panel with a close X and label matching node
  await page.waitForTimeout(500);
  const panel = page.locator('aside, [class*="border-l"]').filter({ hasText: firstNodeLabel ?? '' });
  await expect(panel.first()).toBeVisible({ timeout: 3000 });

  expect(errors).toEqual([]);
});

test('workflows: switch product via ProductSwitcher', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  await page.getByRole('button', { name: 'Credit Card', exact: true }).click();
  await page.getByRole('button', { name: 'BNPL' }).click();
  await page.waitForTimeout(800);

  await expect(page.locator('.react-flow__node').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('simulations: run modal → execute → results drawer opens', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  await page.getByRole('button', { name: /Run simulation/i }).click();
  await expect(page.getByText('Configure run')).toBeVisible();

  await page.locator('input[type="checkbox"]').first().check();
  await page.getByRole('button', { name: 'Run', exact: true }).click();

  await expect(page.getByText(/Approval|Bad rate|Gini/i).first()).toBeVisible({ timeout: 15000 });

  expect(errors).toEqual([]);
});

test('constants: tweak spinbutton → no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/constants');
  await page.waitForTimeout(1500);

  const minAge = page.getByRole('spinbutton').first();
  await minAge.fill('25');
  await minAge.blur();
  await page.waitForTimeout(700);

  expect(errors).toEqual([]);
});
