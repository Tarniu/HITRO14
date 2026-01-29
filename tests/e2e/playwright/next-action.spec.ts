import { test, expect } from '@playwright/test';

const base = '/__e2e_nextaction.html';

test('Client unpaid: banner shows payment CTA and clicking marks paid', async ({ page }) => {
  await page.goto(`${base}?role=client&scenario=payment_unpaid`); // loads public/__e2e_nextaction.html which mounts E2E app

  // Sanity: debug JSON should contain PAYMENT category
  const jsonText = await page.locator('[data-testid="next-action-json"]').innerText();
  expect(jsonText).toContain('"category": "PAYMENT"');

  // Wait for CTA (either Polish or English copy)
  await expect(page.getByRole('button', { name: /Opłać|Pay/ })).toBeVisible({ timeout: 15000 });

  // Click CTA (fuzzy match)
  await page.getByRole('button', { name: /Opłać|Pay/ }).click();

  // Expect toast
  await expect(page.locator('text=Płatność zarejestrowana')).toBeVisible({ timeout: 5000 });

  // Banner should now show no urgent tasks
  await expect(page.locator('text=Brak pilnych zadań')).toBeVisible({ timeout: 5000 });
});

test('Admin no PM: banner shows assign PM and clicking opens modal', async ({ page }) => {
  await page.goto(`${base}?role=admin&scenario=admin_no_pm`);

  // Sanity: ensure engine suggests assign PM
  const adminJson = await page.locator('[data-testid="next-action-json"]').innerText();
  expect(adminJson).toContain('Przypisz opiekuna produkcji');

  await expect(page.getByText('Przypisz opiekuna produkcji')).toBeVisible({ timeout: 15000 });

  // Click CTA (Przypisz PM)
  await page.getByRole('button', { name: /Przypisz PM|Assign PM/ }).click();

  // Expect modal title
  await expect(page.getByText('Przypisz opiekuna produkcji')).toBeVisible({ timeout: 5000 });
});

test('Talent ready task: banner shows start and clicking navigates to Schedule tab', async ({ page }) => {
  await page.goto(`${base}?role=talent&scenario=talent_ready_task`);

  // Sanity: check engine suggests a TASK action
  const tjson = await page.locator('[data-testid="next-action-json"]').innerText();
  expect(tjson).toContain('TASK');

  // The engine may show 'Rozpocznij zadanie' or similar
  await expect(page.getByText(/Rozpocznij|Start/)).toBeVisible({ timeout: 15000 });

  // Click CTA
  await page.getByRole('button', { name: /Rozpocznij|Start/ }).click();

  // Check Schedule tab became active (button has text-red-600 class when active)
  const scheduleBtn = page.locator('button:has-text("Schedule / Timeline")');
  await expect(scheduleBtn).toHaveClass(/text-red-600/);
});
