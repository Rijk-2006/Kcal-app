// Tests voor de bronnenpagina: alle bronnen van de app op één plek.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

test('Profiel → Alle bronnen laat elke bron zien, met waarvoor en een link', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('navigation').getByRole('button', { name: 'Profiel' }).click();
  await page.getByRole('button', { name: 'Alle bronnen' }).click();
  const scherm = page.locator('#s-bronnen');
  await expect(scherm).toBeVisible();
  const aantal = await page.evaluate(async () => Object.keys((await import('/js/plan.js')).SRC).length);
  await expect(scherm.locator('li')).toHaveCount(aantal);
  // Elke bron heeft een link en een korte uitleg waarvoor de app hem gebruikt.
  for (const li of await scherm.locator('li').all()) {
    await expect(li.locator('a')).toHaveAttribute('href', /^https:\/\//);
    await expect(li.locator('.use')).not.toBeEmpty();
  }
  await expect(scherm).not.toContainText(/undefined|NaN/);
});

test('ook vanaf het tabblad Plan kom je bij alle bronnen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();
  await page.locator('#s-plan').getByRole('button', { name: 'Alle bronnen' }).click();
  await expect(page.locator('#s-bronnen')).toBeVisible();
});
