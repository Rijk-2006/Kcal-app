// Tests voor de kleurenthema's (Warm, Forest, Dusk) op het scherm Profiel.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

const achtergrond = page => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('een thema kiezen verandert de kleuren van de hele app', async ({ page }) => {
  await metPlan(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'warm');
  expect(await achtergrond(page)).toBe('rgb(20, 17, 14)');          // Warm: #14110E

  await page.getByRole('navigation').getByRole('button', { name: 'Profiel' }).click();
  await page.getByRole('button', { name: 'Forest' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'forest');
  await expect(page.getByRole('button', { name: 'Forest' })).toHaveAttribute('aria-pressed', 'true');
  expect(await achtergrond(page)).toBe('rgb(15, 36, 27)');          // Forest: #0F241B

  // Ook de tekening op Vandaag (de ring) volgt het thema: Dusk-accent #B9C6DE.
  await page.getByRole('button', { name: 'Dusk' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'Vandaag' }).click();
  const ring = await page.locator('#dial .ring-progress').evaluate(e => getComputedStyle(e).stroke);
  expect(ring).toBe('rgb(185, 198, 222)');
});

// OPDRACHT 6 (in js/theme.js): de functie saveTheme().
// Deze test staat uit (fixme) tot je de opdracht af hebt. Haal dan 'fixme' weg: test.fixme( wordt test(
test.fixme('je gekozen thema blijft na verversen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('navigation').getByRole('button', { name: 'Profiel' }).click();
  await page.getByRole('button', { name: 'Dusk' }).click();

  await page.reload();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dusk');
  expect(await achtergrond(page)).toBe('rgb(26, 28, 43)');          // Dusk: #1A1C2B
});
