import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('Beautify button aligns nodes into a regular grid', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  // Nudge one node to an obviously off-grid spot so we can see Beautify fix it.
  const node = page.locator('.react-flow__node').nth(2);
  const box = await node.boundingBox();
  if (!box) throw new Error('no node box');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 73, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(200);

  // Click somewhere on the canvas to ensure focus isn't on the node, then click Beautify.
  await page.getByRole('button', { name: /Beautify/i }).click();
  await page.waitForTimeout(700);

  // After beautify (horizontal flow): X is determined by rank and must land on the grid
  // originX + k * rankGap. Y is lane-centred, so we don't assert a strict grid on it.
  const xs = await page.evaluate(() => {
    const raw = localStorage.getItem('sg-workflows');
    if (!raw) return null;
    const state = JSON.parse(raw).state;
    const wf = Object.values<{ nodes: { position: { x: number } }[] }>(state.workflows).find(
      (w) => w.nodes.length > 0,
    );
    return wf?.nodes.map((n) => n.position.x) ?? [];
  });
  expect(xs.length).toBeGreaterThan(0);

  const rankGap = 280;
  const originX = 80;
  for (const x of xs) {
    const offset = x - originX;
    expect(offset % rankGap, `x=${x} is not on a grid rank`).toBe(0);
  }

  expect(errors).toEqual([]);
});
