import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('select node and press Delete → node is removed', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  const before = await page.locator('.react-flow__node').count();
  expect(before).toBeGreaterThan(1);

  // Click a middle node (first is Start, avoid deleting the root)
  await page.locator('.react-flow__node').nth(2).click();
  await page.keyboard.press('Delete');

  await page.waitForFunction((n) => document.querySelectorAll('.react-flow__node').length < n, before, {
    timeout: 3000,
  });

  const after = await page.locator('.react-flow__node').count();
  expect(after).toBe(before - 1);

  expect(errors).toEqual([]);
});

test('Backspace also deletes the selected node', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  const before = await page.locator('.react-flow__node').count();

  await page.locator('.react-flow__node').nth(2).click();
  await page.keyboard.press('Backspace');

  await page.waitForFunction((n) => document.querySelectorAll('.react-flow__node').length < n, before, {
    timeout: 3000,
  });

  expect(errors).toEqual([]);
});
