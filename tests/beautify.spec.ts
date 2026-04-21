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

  // After beautify: same rank means same Y in persisted store; pick two source nodes
  // of the first edge and check both endpoints sit on canonical grid Y positions.
  const positions = await page.evaluate(() => {
    const raw = localStorage.getItem('sg-workflows');
    if (!raw) return null;
    const state = JSON.parse(raw).state;
    const wf = Object.values<{ nodes: { position: { y: number } }[] }>(state.workflows).find(
      (w) => w.nodes.length > 0,
    );
    return wf?.nodes.map((n) => n.position.y) ?? [];
  });
  expect(positions.length).toBeGreaterThan(0);

  // Every y coordinate after beautify must be on a row-gap multiple relative to originY (40).
  const rowGap = 120;
  const originY = 40;
  for (const y of positions) {
    const offset = y - originY;
    expect(offset % rowGap, `y=${y} is not on a grid row`).toBe(0);
  }

  expect(errors).toEqual([]);
});
