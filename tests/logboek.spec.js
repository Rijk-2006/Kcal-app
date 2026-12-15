// logboek.spec.js
// Stappenplan 7: trainingslogboek. Per oefening sets met herhalingen en gewicht, en een grafiek per oefening.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

async function openLogboek(page) {
  await page.getByRole('button', { name: 'Training bijhouden' }).click();
  await expect(page.locator('#s-training')).toBeVisible();
}
async function set(page, reps, kg) {
  await page.getByLabel('Herhalingen', { exact: true }).fill(String(reps));
  await page.getByLabel('Gewicht in kg', { exact: true }).fill(String(kg));
  await page.getByRole('button', { name: 'Set toevoegen' }).click();
}

test('leeg logboek zegt wat je moet doen, en je kiest uit de oefeningen van je plan', async ({ page }) => {
  await metPlan(page);
  await openLogboek(page);
  await expect(page.locator('#t-empty')).toBeVisible();
  await expect(page.locator('#t-empty')).toContainText('Voeg je eerste set toe');
  const options = await page.locator('#t-ex option').allTextContents();
  expect(options).toContain('Beenpers');
  expect(options).toContain('Lat pulldown');
});

test('een set toevoegen: staat in de lijst, in de grafiek en blijft na herladen', async ({ page }) => {
  await metPlan(page);
  await openLogboek(page);
  await page.locator('#t-ex').selectOption('Beenpers');
  await set(page, 10, 60);
  await set(page, 9, 60);
  await expect(page.locator('#t-today li')).toHaveCount(2);
  await expect(page.locator('#t-today')).toContainText('10 × 60 kg');
  await expect(page.locator('#t-empty')).toBeHidden();
  await expect(page.locator('#t-chart circle')).toHaveCount(1);
  await page.reload();
  await openLogboek(page);
  await page.locator('#t-ex').selectOption('Beenpers');
  await expect(page.locator('#t-today li')).toHaveCount(2);
});

test('een set weghalen', async ({ page }) => {
  await metPlan(page);
  await openLogboek(page);
  await set(page, 8, 20);
  await page.getByRole('button', { name: /Weghalen: 8 × 20 kg/ }).click();
  await expect(page.locator('#t-today li')).toHaveCount(0);
  await expect(page.locator('#t-empty')).toBeVisible();
});

test('zonder herhalingen of met een raar getal komt er geen set bij', async ({ page }) => {
  await metPlan(page);
  await openLogboek(page);
  await set(page, '', 20);
  await expect(page.locator('#t-err')).toBeVisible();
  await set(page, 8, 900);
  await expect(page.locator('#t-err')).toBeVisible();
  await expect(page.locator('#t-today li')).toHaveCount(0);
});

test('grafiek per oefening en "vorige keer" uit eerdere dagen', async ({ page }) => {
  const days = [9, 5, 2].map(n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  await metPlan(page);
  await page.evaluate(days => {
    const s = JSON.parse(localStorage.getItem('kcal-app'));
    s.workouts = [
      { d: days[0], ex: 'Beenpers', r: 10, kg: 50 }, { d: days[1], ex: 'Beenpers', r: 10, kg: 55 },
      { d: days[2], ex: 'Beenpers', r: 8, kg: 60 }, { d: days[2], ex: 'Beenpers', r: 7, kg: 60 },
      { d: days[2], ex: 'Lat pulldown', r: 12, kg: 35 },
    ];
    localStorage.setItem('kcal-app', JSON.stringify(s));
  }, days);
  await page.reload();
  await openLogboek(page);
  await page.locator('#t-ex').selectOption('Beenpers');
  await expect(page.locator('#t-chart circle')).toHaveCount(3);
  await expect(page.locator('#t-last')).toContainText('8 × 60 kg, 7 × 60 kg');
  await page.locator('#t-ex').selectOption('Lat pulldown');
  await expect(page.locator('#t-chart circle')).toHaveCount(1);
  await expect(page.locator('#t-last')).toContainText('12 × 35 kg');
});

test('gegevens van voor het logboek (zonder workouts) laden gewoon', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await metPlan(page);   // metPlan bewaart het oude formaat, zonder 'workouts'
  await openLogboek(page);
  await expect(page.locator('#t-empty')).toBeVisible();
  await set(page, 5, 0);
  await expect(page.locator('#t-today')).toContainText('5 × eigen gewicht');
  expect(errors).toEqual([]);
});
