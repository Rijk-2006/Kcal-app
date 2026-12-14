// Tests voor bewaren: blijft alles staan als je de pagina ververst?
// Deze tests falen totdat OPDRACHT 1, 2 en 3 af zijn. Dat is de bedoeling:
// rood = nog niet af, groen = het werkt.
const { test, expect } = require('@playwright/test');

test('je profiel blijft staan na verversen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();
  await page.locator('#sex').getByRole('button', { name: 'Vrouw' }).click();
  await expect(page.locator('#calc .total')).toContainText('2.840 kcal');

  await page.reload();

  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();
  await expect(page.locator('#calc .total')).toContainText('2.840 kcal');
});

test('toegevoegd eten blijft staan na verversen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Banaan/ }).click();
  await expect(page.locator('#left')).toHaveText('870');   // 960 - 90

  await page.reload();

  await expect(page.locator('#left')).toHaveText('870');
});

test('weggehaald eten komt niet terug na verversen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Banaan/ }).click();
  await page.getByRole('button', { name: 'Ongedaan maken' }).click();
  await expect(page.locator('#left')).toHaveText('960');

  await page.reload();

  await expect(page.locator('#left')).toHaveText('960');
});
