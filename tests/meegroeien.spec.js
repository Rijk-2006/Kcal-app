// meegroeien.spec.js
// Stappenplan 9: voorstel om zwaarder te gaan als je bij alle sets het hoogste aantal herhalingen haalde,
// en oefeningen die je vaak overslaat minder vaak voorstellen.
// Het standaardvoorbeeld is een beginner: 10–15 herhalingen, schema ma (A), wo (B), vr (A).
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
// De laatste n maandagen vóór vandaag.
const mondays = n => { const out = [], d = new Date(); d.setDate(d.getDate() - 1); while (out.length < n) { if (d.getDay() === 1) out.push(iso(d)); d.setDate(d.getDate() - 1); } return out; };

async function metSets(page, workouts) {
  await metPlan(page);
  await page.evaluate(w => { const s = JSON.parse(localStorage.getItem('kcal-app')); s.workouts = w; localStorage.setItem('kcal-app', JSON.stringify(s)); }, workouts);
  await page.reload();
  await page.getByRole('button', { name: 'Training bijhouden' }).click();
}

test('alle sets op het hoogste aantal herhalingen: voorstel om zwaarder te gaan', async ({ page }) => {
  const d = daysAgo(2);
  await metSets(page, [{ d, ex: 'Beenpers', r: 15, kg: 60 }, { d, ex: 'Beenpers', r: 15, kg: 60 }]);
  await page.locator('#t-ex').selectOption('Beenpers');
  await expect(page.locator('#t-up')).toBeVisible();
  await expect(page.locator('#t-up')).toContainText('iets zwaarder');
});

test('niet bij alle sets het hoogste aantal: geen voorstel', async ({ page }) => {
  const d = daysAgo(2);
  await metSets(page, [{ d, ex: 'Beenpers', r: 15, kg: 60 }, { d, ex: 'Beenpers', r: 13, kg: 60 }]);
  await page.locator('#t-ex').selectOption('Beenpers');
  await expect(page.locator('#t-up')).toBeHidden();
});

test('met je eigen gewicht: voorstel voor een moeilijkere variant', async ({ page }) => {
  const d = daysAgo(2);
  await metSets(page, [{ d, ex: 'Plank', r: 15, kg: 0 }, { d, ex: 'Plank', r: 15, kg: 0 }]);
  await page.locator('#t-ex').selectOption('Plank');
  await expect(page.locator('#t-up')).toContainText('moeilijkere variant');
});

test('een oefening die je vaak overslaat, komt onderaan en de app zegt het', async ({ page }) => {
  // Drie maandagen (training A) alles gedaan, behalve Beenpers.
  const w = mondays(3).flatMap(d => ['Borstpers (machine)', 'Lat pulldown', 'Hip thrust (machine)', 'Plank'].map(ex => ({ d, ex, r: 12, kg: 20 })));
  await metSets(page, w);
  const options = await page.locator('#t-ex option').allTextContents();
  expect(options.at(-1)).toBe('Beenpers');
  await expect(page.locator('#t-skip')).toContainText('Beenpers');
  await expect(page.locator('#t-ex')).not.toHaveValue('Beenpers');
});

test('zonder sets: geen voorstel en geen melding over overslaan', async ({ page }) => {
  await metSets(page, []);
  await expect(page.locator('#t-up')).toBeHidden();
  await expect(page.locator('#t-skip')).toBeHidden();
});
