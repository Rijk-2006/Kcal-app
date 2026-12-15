// Tests voor het scherm Vandaag: een lege dag, je eetmomenten uit je plan en de echte tijd.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

test('je dag begint leeg: geen voorbeeldmaaltijden', async ({ page }) => {
  await metPlan(page);
  await expect(page.locator('#eaten')).toHaveText('0');
  await expect(page.locator('#log')).toContainText('Nog niets gegeten');
  await expect(page.locator('#log-count')).toHaveText('0 momenten');
});

test('het volgende eetmoment komt uit je plan en de echte tijd', async ({ page }) => {
  // Zet de klok van de browser op 10:00.
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00'));
  await metPlan(page);
  // Plan: eten om 08:00, 12:45, 17:15 en 22:00. Om 10:00 is lunch de volgende.
  // 3240 kcal / 4 = 810 kcal per moment; 109 g eiwit / 4 = ongeveer 27 g.
  await expect(page.locator('#next-time')).toHaveText('12:45');
  await expect(page.locator('#next-name')).toHaveText('Lunch');
  await expect(page.locator('#next-hint')).toHaveText('Mik op ± 810 kcal en 27 g eiwit');
});

test('snel toevoegen gebruikt de tijd van nu', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T15:30:00'));
  await metPlan(page);
  await page.getByRole('button', { name: /Banaan/ }).click();
  await expect(page.locator('#log li').first()).toContainText('15:30');
  await expect(page.locator('#log-count')).toHaveText('1 moment');
});

// De datum van vandaag bovenaan (dateText() in js/main.js).
test('bovenaan staat de datum van vandaag', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00'));
  await metPlan(page);
  // i = hoofdletters maken niet uit: 'maandag' en 'Maandag' zijn allebei goed.
  await expect(page.locator('#today-date')).toHaveText(/^maandag 14 december$/i);
});

// Koolhydraten en vet hebben geen bron en de app weet ze van bijna geen eten: alleen kcal en eiwit.
test('Vandaag toont alleen eiwit naast de kcal, geen geschatte koolhydraten of vet', async ({ page }) => {
  await metPlan(page);
  await expect(page.locator('#macros .eiwit')).toContainText('0 / 109 g');
  await expect(page.locator('#macros')).not.toContainText('Koolhydraten');
  await expect(page.locator('#macros')).not.toContainText('Vet');
});

// Voortgang laat geen nepgegevens zien zolang er geen echte metingen zijn.
test('Voortgang is eerlijk leeg zonder metingen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('navigation').getByRole('button', { name: 'Voortgang' }).click();
  const scherm = page.locator('#s-voortgang');
  await expect(scherm).toContainText('Nog geen metingen');
  for (const nep of ['68,4', 'dagen op rij', 'Je plan is bijgesteld', 'weken te gaan']) await expect(scherm).not.toContainText(nep);
});
