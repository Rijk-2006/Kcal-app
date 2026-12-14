// Tests voor bewaren: blijft alles staan als je de pagina ververst?
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

test('je plan blijft staan na verversen', async ({ page }) => {
  await metPlan(page, { weight: 69, target: 75 });
  await expect(page.locator('#goal1')).toHaveText('3.260');

  await page.reload();

  await expect(page.locator('#ob')).toBeHidden();
  await expect(page.locator('#goal1')).toHaveText('3.260');
});

test('toegevoegd eten blijft staan na verversen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: /Banaan/ }).click();
  await expect(page.locator('#left')).toHaveText('3.150');   // 3240 - 90

  await page.reload();

  await expect(page.locator('#left')).toHaveText('3.150');
});

test('weggehaald eten komt niet terug na verversen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: /Banaan/ }).click();
  await page.getByRole('button', { name: 'Ongedaan maken' }).click();
  await expect(page.locator('#left')).toHaveText('3.240');

  await page.reload();

  await expect(page.locator('#left')).toHaveText('3.240');
});

test('eten van gisteren staat er vandaag niet meer', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: /Banaan/ }).click();
  // Doe alsof het bewaarde eten van gisteren is.
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('kcal-app')); d.date = '2000-01-01'; localStorage.setItem('kcal-app', JSON.stringify(d)); });

  await page.reload();

  await expect(page.locator('#left')).toHaveText('3.240');
  await expect(page.locator('#log')).toContainText('Nog niets gegeten');
});
