import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('simulation does not crash when a referenced variable is missing', async ({ page }) => {
  const errors: string[] = [];
  const dialogs: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('dialog', async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });

  await page.goto('/workflows');
  await page.waitForSelector('.react-flow__node');

  // Corrupt the active workflow by removing a middle node that produces a variable
  // downstream splits/rules depend on. We target index 2 (past Start) — in the cc seed
  // that's the Fraud Check or an equivalent producer.
  await page.locator('.react-flow__node').nth(2).click();
  await page.keyboard.press('Delete');
  await page.waitForTimeout(300);

  // Run simulation
  await page.getByRole('button', { name: /Run simulation/i }).click();
  await expect(page.getByText('Configure run')).toBeVisible();
  await page.locator('input[type="checkbox"]').first().check();
  await page.getByRole('button', { name: 'Run', exact: true }).click();

  // Results drawer should still open — the simulation must not have thrown a
  // "Simulation failed: X is not defined" alert.
  await expect(page.getByText(/Approval|Bad rate|Gini/i).first()).toBeVisible({ timeout: 15000 });

  const crashAlerts = dialogs.filter((m) => /Simulation failed/i.test(m));
  expect(crashAlerts, `unexpected alerts: ${crashAlerts.join(' | ')}`).toEqual([]);
  expect(errors).toEqual([]);
});
