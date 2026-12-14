// Tests voor het scherm Profiel: je antwoorden, plan opnieuw maken en gegevens wissen.
const { test, expect } = require('@playwright/test');
const { metPlan, naarPlan } = require('./helpers');

const naarProfiel = page => page.getByRole('navigation').getByRole('button', { name: 'Profiel' }).click();

test('Profiel laat je antwoorden en je plan zien', async ({ page }) => {
  await metPlan(page);
  await naarProfiel(page);
  await expect(page.locator('#s-profiel')).toBeVisible();
  await expect(page.locator('#pf-plan')).toContainText('3.240 kcal');
  await expect(page.locator('#pf-answers')).toContainText('Spiermassa opbouwen');
  await expect(page.locator('#pf-answers')).toContainText('68,0 kg');
  await expect(page.locator('#s-profiel')).not.toContainText(/undefined|NaN/);
  // Ook het rondje rechtsboven op Vandaag brengt je hier.
  await page.getByRole('navigation').getByRole('button', { name: 'Vandaag' }).click();
  await page.locator('#s-vandaag').getByRole('button', { name: 'Profiel' }).click();
  await expect(page.locator('#s-profiel')).toBeVisible();
});

test('Plan opnieuw maken: je antwoorden staan al ingevuld', async ({ page }) => {
  await metPlan(page);
  await naarProfiel(page);
  await page.getByRole('button', { name: 'Plan opnieuw maken' }).click();
  await expect(page.locator('#ob')).toBeVisible();
  await page.locator('#ob .step.on [data-next]').click();   // welkom

  // Elke vraag is al beantwoord, dus Volgende staat steeds aan. Alleen je gewicht passen we aan.
  for (let i = 0; i < 20; i++) {
    const stap = await page.locator('#ob .step.on').getAttribute('data-step');
    if (stap === 'plan') break;
    if (stap === 'jij') await page.locator('#ob [aria-label^="Gewicht"]').fill('69');
    if (stap === 'streef') await expect(page.locator('#ob [aria-label^="Streefgewicht"]')).toHaveValue('74,0');
    await expect(page.locator('#ob .step.on [data-next]'), `Volgende staat uit bij "${stap}"`).toBeEnabled({ timeout: 3000 });
    await page.locator('#ob .step.on [data-next]').click();
  }
  // 69 kg in plaats van 68: dagdoel 3.260 in plaats van 3.240.
  await expect(page.locator('#ob .p-kcal')).toHaveText('3.260', { timeout: 3000 });
  await page.getByRole('button', { name: 'Bewaar mijn nieuwe plan' }).click();
  await expect(page.locator('#goal1')).toHaveText('3.260');
  await page.reload();
  await expect(page.locator('#goal1')).toHaveText('3.260');
});

test('Plan opnieuw maken kun je afbreken', async ({ page }) => {
  await metPlan(page);
  await naarProfiel(page);
  await page.getByRole('button', { name: 'Plan opnieuw maken' }).click();
  await page.getByRole('button', { name: 'Terug naar de app' }).click();
  await expect(page.locator('#ob')).toBeHidden();
  await expect(page.locator('#s-profiel')).toBeVisible();
});

test('Gegevens wissen vraagt eerst of je het zeker weet', async ({ page }) => {
  await metPlan(page);
  await naarProfiel(page);
  await page.getByRole('button', { name: 'Gegevens wissen' }).click();
  await expect(page.locator('#wipe-confirm')).toBeVisible();
  await page.getByRole('button', { name: 'Annuleren' }).click();
  await expect(page.locator('#wipe-confirm')).toBeHidden();
  await page.reload();
  await expect(page.locator('#ob')).toBeHidden();   // niets gewist
});

// OPDRACHT 4 (in js/storage.js): de functie clear().
// Deze test staat uit (fixme) tot je de opdracht af hebt. Haal dan 'fixme' weg: test.fixme( wordt test(
test.fixme('na Gegevens wissen begin je opnieuw bij het beginscherm', async ({ page }) => {
  await metPlan(page);
  await naarProfiel(page);
  await page.getByRole('button', { name: 'Gegevens wissen' }).click();
  await page.getByRole('button', { name: 'Ja, wis alles' }).click();
  await expect(page.locator('#ob')).toBeVisible();
  await expect(page.locator('#ob .step.on')).toHaveAttribute('data-step', 'welkom');
  expect(await page.evaluate(() => localStorage.getItem('kcal-app'))).toBeNull();
  await page.reload();
  await expect(page.locator('#ob')).toBeVisible();
});
