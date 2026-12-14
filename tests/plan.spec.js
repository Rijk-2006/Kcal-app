// Eerste test: klopt het dagdoel dat de app uitrekent?
// Een test doet wat een gebruiker doet (klikken, kijken) en controleert of het resultaat klopt.
const { test, expect } = require('@playwright/test');

test('het dagdoel klopt voor een man van 20, 180 cm, 68,4 kg', async ({ page }) => {
  // 1. Open de app.
  await page.goto('/');

  // 2. Ga naar het scherm Plan (via het menu onderin).
  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();

  // 3. Controleer het dagdoel.
  //    Rustverbruik: 10 x 68,4 + 6,25 x 180 - 5 x 20 + 5 = 1714
  //    Met beweging: 1714 x 1,55 = 2657
  //    Plus aankomen (0,4 kg per week): 2657 + 440 = 3097, afgerond 3100
  await expect(page.locator('#calc .total')).toContainText('3.100 kcal');
});

test('het dagdoel gaat omhoog als je zwaarder wordt', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();

  // Klik 10 keer op + bij Gewicht (10 x 0,1 kg = 1 kg erbij).
  const plus = page.locator('[data-k="weight"]').getByRole('button', { name: 'Meer' });
  for (let i = 0; i < 10; i++) {
    await plus.click();
  }

  // 1 kg zwaarder: rustverbruik +10, met beweging +15,5, dus 3112,5 en afgerond 3110.
  await expect(page.locator('#calc .total')).toContainText('3.110 kcal');
});

test('een foto toevoegen laat de kcal-teller zakken', async ({ page }) => {
  await page.goto('/');

  // Eerst staat er 960 kcal nog te eten.
  await expect(page.locator('#left')).toHaveText('960');

  // Open het menu met de grote + knop, kies Foto maken, en gebruik het voorbeeldbord.
  await page.getByRole('button', { name: 'Eten toevoegen' }).first().click();
  await page.locator('[data-scan="foto"]').click();
  await page.getByRole('button', { name: 'Voorbeeld' }).click();

  // Wacht tot de app het bord heeft "herkend", en voeg het toe.
  await page.getByRole('button', { name: 'Toevoegen aan avondeten' }).click();

  // 960 - 663 = 297 kcal over.
  await expect(page.locator('#left')).toHaveText('297');
});
