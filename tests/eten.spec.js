// Tests voor zelf eten invoeren, aanpassen en weghalen.
const { test, expect } = require('@playwright/test');
const { metPlan, voegToe } = require('./helpers');

let fouten = [];
test.beforeEach(({ page }) => { fouten = []; page.on('pageerror', e => fouten.push(e.message)); });
test.afterEach(() => expect(fouten, 'fouten op de pagina').toEqual([]));

test('zelf eten invoeren telt kcal en eiwit op, ook na verversen', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T13:05:00'));
  await metPlan(page);
  await voegToe(page, 'Boterham met kaas', 250, 12);
  await expect(page.locator('#left')).toHaveText('2.990');          // 3240 - 250
  await expect(page.locator('#macros .eiwit')).toContainText('12 / 109 g');
  await expect(page.locator('#log')).toContainText('Boterham met kaas');
  await expect(page.locator('#log')).toContainText('13:05');
  await page.reload();
  await expect(page.locator('#left')).toHaveText('2.990');
});

test('zonder kcal kun je niet bewaren', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: 'Eten toevoegen' }).first().click();
  await page.getByRole('button', { name: 'Zelf invoeren' }).click();
  await page.getByLabel('Wat at je?').fill('Appel');
  await expect(page.getByRole('button', { name: 'Bewaar' })).toBeDisabled();
  await page.getByLabel('Kcal', { exact: true }).fill('-5');
  await expect(page.getByRole('button', { name: 'Bewaar' })).toBeDisabled();
});

test('eten aanpassen: tik erop, verander de kcal, bewaar', async ({ page }) => {
  await metPlan(page);
  await voegToe(page, 'Pasta', 600, 20);
  await page.locator('#log li', { hasText: 'Pasta' }).click();
  await expect(page.getByLabel('Kcal', { exact: true })).toHaveValue('600');
  await page.getByLabel('Kcal', { exact: true }).fill('700');
  await page.getByRole('button', { name: 'Bewaar' }).click();
  await expect(page.locator('#left')).toHaveText('2.540');          // 3240 - 700
  await expect(page.locator('#log li')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#left')).toHaveText('2.540');
});

test('eten weghalen, en weer terugzetten met Ongedaan maken', async ({ page }) => {
  await metPlan(page);
  await voegToe(page, 'Pasta', 600);
  await page.locator('#log li', { hasText: 'Pasta' }).click();
  await page.getByRole('button', { name: 'Weghalen' }).click();
  await expect(page.locator('#left')).toHaveText('3.240');
  await page.getByRole('button', { name: 'Ongedaan maken' }).click();
  await expect(page.locator('#left')).toHaveText('2.640');
  await page.locator('#log li', { hasText: 'Pasta' }).click();
  await page.getByRole('button', { name: 'Weghalen' }).click();
  await page.reload();
  await expect(page.locator('#left')).toHaveText('3.240');
  await expect(page.locator('#log')).toContainText('Nog niets gegeten');
});

test('wat je eerder at, staat de volgende dag klaar onder Snel toevoegen', async ({ page }) => {
  await metPlan(page);
  await expect(page.locator('#chips button')).toHaveCount(0);       // nog niets ingevoerd: geen verzonnen knoppen
  await voegToe(page, 'Kwark', 180, 20);
  // Doe alsof het morgen is.
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('kcal-app')); d.date = '2000-01-01'; localStorage.setItem('kcal-app', JSON.stringify(d)); });
  await page.reload();
  await expect(page.locator('#left')).toHaveText('3.240');
  await page.locator('#chips').getByRole('button', { name: /Kwark/ }).click();
  await expect(page.locator('#left')).toHaveText('3.060');
  await expect(page.locator('#macros .eiwit')).toContainText('20 / 109 g');
});

test('geen nep-fotoscan en geen knoppen die niets doen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: 'Eten toevoegen' }).first().click();
  await expect(page.locator('#sheet').getByRole('button', { name: /Foto maken|De app schat/ })).toHaveCount(0);
  // Elke knop in het menu doet iets: hij opent een formulier of een scherm.
  for (const naam of ['Zelf invoeren', 'Zoeken', 'Barcode']) await expect(page.locator('#sheet').getByRole('button', { name: naam })).toHaveCount(1);
  await expect(page.locator('#s-scan')).toHaveCount(0);
});

// Gegevens van de vorige versie (met maaltijden van de fotoscan) moeten gewoon laden.
test('oude gegevens laden nog, en oud eten kun je weghalen', async ({ page }) => {
  await metPlan(page);
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('kcal-app'));
    d.meals = [{ t: 12.5, name: 'Lunch', what: 'Kip, rijst, broccoli, pindasaus', kcal: 663, p: 50, src: 'Foto', restore: { t: 12.75, name: 'Lunch', kcal: 810 } },
               { t: 9, name: 'Snel toegevoegd', what: 'Banaan', kcal: 90, p: 1, src: 'Snel' }];
    delete d.recent;
    localStorage.setItem('kcal-app', JSON.stringify(d));
  });
  await page.reload();
  await expect(page.locator('#left')).toHaveText('2.487');          // 3240 - 663 - 90
  await page.locator('#log li', { hasText: 'Banaan' }).click();
  await page.getByRole('button', { name: 'Weghalen' }).click();
  await expect(page.locator('#left')).toHaveText('2.577');
});
