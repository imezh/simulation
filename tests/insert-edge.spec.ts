import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('hover an edge shows + button, click inserts node between source and target', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  const beforeNodeCount = await page.locator('.react-flow__node').count();
  const beforeEdgeCount = await page.locator('.react-flow__edge').count();
  expect(beforeEdgeCount).toBeGreaterThan(0);

  // Hover the first edge's hit area (our InsertableEdge adds a wide transparent path)
  const edge = page.locator('.react-flow__edge').first();
  await edge.hover({ force: true });

  const plusBtn = page.getByRole('button', { name: 'Insert node' }).first();
  await expect(plusBtn).toBeVisible({ timeout: 3000 });
  await plusBtn.click();

  // Add-node panel appears in "Insert a node" mode
  await expect(page.getByText('Insert a node')).toBeVisible();

  // Pick "Assignment" from the catalog
  await page.getByRole('button', { name: /Assignment/i }).first().click();

  // After insertion: one more node and one more edge (edge split into 2, so +1)
  await page.waitForFunction(
    (n) => document.querySelectorAll('.react-flow__node').length > n,
    beforeNodeCount,
    { timeout: 3000 },
  );

  const afterNodeCount = await page.locator('.react-flow__node').count();
  const afterEdgeCount = await page.locator('.react-flow__edge').count();
  expect(afterNodeCount).toBe(beforeNodeCount + 1);
  expect(afterEdgeCount).toBe(beforeEdgeCount + 1);

  expect(errors).toEqual([]);
});
