// Tests voor je plan in de app: klopt het dagdoel, en zie je waarom?
// Een test doet wat een gebruiker doet (klikken, kijken) en controleert of het resultaat klopt.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

test('het dagdoel komt uit je plan: 3.240 kcal voor het standaardvoorbeeld', async ({ page }) => {
  await metPlan(page);
  // Rustverbruik: 10 x 68 + 6,25 x 180 - 5 x 20 + 5 = 1710
  // Met beweging (zitten 1,45 + 3x trainen 0,2 = 1,65): 2822, plus 15% om aan te komen: 3245, afgerond 3240
  await expect(page.locator('#goal1')).toHaveText('3.240');
  await expect(page.locator('#left')).toHaveText('3.240');
});

test('het dagdoel gaat omhoog als je zwaarder bent', async ({ page }) => {
  await metPlan(page, { weight: 69, target: 75 });
  // 1 kg zwaarder: rust +10 = 1720, x 1,65 = 2838, + 15% = 3264, afgerond 3260
  await expect(page.locator('#goal1')).toHaveText('3.260');
});

test('het tabblad Plan laat je hele plan zien, met Waarom en bronnen', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();
  await expect(page.locator('#plan-view .p-kcal')).toHaveText('3.240', { timeout: 3000 });
  await expect(page.locator('#plan-view .top3 li')).toHaveCount(3);
  await expect(page.locator('#plan-view .facts .fact')).toHaveCount(4);
  await expect(page.locator('#plan-view .src-list li').first()).toBeAttached();
  await expect(page.locator('#plan-view')).not.toContainText(/undefined|NaN/);
});

test('"Waarom dit dagdoel?" op Vandaag brengt je naar je plan', async ({ page }) => {
  await metPlan(page);
  await page.getByRole('button', { name: 'Waarom dit dagdoel?' }).click();
  await expect(page.locator('#s-plan')).toBeVisible();
});

test('een foto toevoegen laat de kcal-teller zakken', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00'));
  await metPlan(page);
  await expect(page.locator('#left')).toHaveText('3.240');

  // Open het menu met de grote + knop, kies Foto maken, en gebruik het voorbeeldbord.
  await page.getByRole('button', { name: 'Eten toevoegen' }).first().click();
  await page.locator('[data-scan="foto"]').click();
  await page.getByRole('button', { name: 'Voorbeeld' }).click();

  // Om 10:00 is lunch (rond 12:45) het volgende eetmoment.
  await page.getByRole('button', { name: 'Toevoegen aan lunch' }).click();

  // 3240 - 663 = 2577 kcal over.
  await expect(page.locator('#left')).toHaveText('2.577');
  await expect(page.locator('#log')).toContainText('Lunch');
});
