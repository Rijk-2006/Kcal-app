// Tests voor Voortgang: gewicht invullen, de grafiek en het bijstellen van je plan na twee weken.
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

let fouten = [];
test.beforeEach(({ page }) => { fouten = []; page.on('pageerror', e => fouten.push(e.message)); });
test.afterEach(() => expect(fouten, 'fouten op de pagina').toEqual([]));

const naarVoortgang = page => page.getByRole('navigation').getByRole('button', { name: 'Voortgang' }).click();
const weeg = async (page, kg) => { await page.getByLabel('Gewicht vandaag in kg').fill(kg); await page.locator('#w-save').click(); };

// Zet metingen klaar: kgVoor(dagenGeleden) geeft het gewicht van die dag (of null = niet gewogen).
async function metingen(page, kgVoor, dagen = 15) {
  await page.evaluate(({ f, dagen }) => {
    const kgVoor = eval(f);
    const d = JSON.parse(localStorage.getItem('kcal-app'));
    d.weights = [];
    for (let i = dagen - 1; i >= 0; i--) {
      const kg = kgVoor(i); if (kg === null) continue;
      const x = new Date(); x.setDate(x.getDate() - i);
      d.weights.push({ d: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`, kg });
    }
    localStorage.setItem('kcal-app', JSON.stringify(d));
  }, { f: kgVoor.toString(), dagen });
  await page.reload();
  await naarVoortgang(page);
}

test('gewicht invullen: het staat in de lijst en de grafiek, ook na verversen', async ({ page }) => {
  await metPlan(page);
  await naarVoortgang(page);
  await expect(page.locator('#w-empty')).toBeVisible();
  await weeg(page, '68,4');
  await expect(page.locator('#w-list')).toContainText('68,4 kg');
  await expect(page.locator('#w-chart circle.day')).toHaveCount(1);
  await expect(page.locator('#w-empty')).toBeHidden();
  // Dezelfde dag nog eens: de meting wordt vervangen, niet dubbel.
  await weeg(page, '68,6');
  await expect(page.locator('#w-list li')).toHaveCount(1);
  await page.reload();
  await naarVoortgang(page);
  await expect(page.locator('#w-list')).toContainText('68,6 kg');
});

test('een verkeerd gewicht kun je niet bewaren, en een meting kun je weghalen', async ({ page }) => {
  await metPlan(page);
  await naarVoortgang(page);
  for (const fout of ['abc', '20', '400']) {
    await page.getByLabel('Gewicht vandaag in kg').fill(fout);
    await expect(page.locator('#w-save')).toBeDisabled();
  }
  await weeg(page, '70');
  await page.getByRole('button', { name: /Weghalen: .*70,0 kg/ }).click();
  await expect(page.locator('#w-list li')).toHaveCount(0);
  await page.reload();
  await naarVoortgang(page);
  await expect(page.locator('#w-empty')).toBeVisible();
});

test('minder dan twee weken gewogen: nog geen voorstel', async ({ page }) => {
  await metPlan(page);
  await metingen(page, i => 68, 10);
  await expect(page.locator('#w-adjust')).toBeHidden();
  await expect(page.locator('#w-status')).toContainText('Nog 5 dagen');
});

test('te langzaam aangekomen: voorstel om meer te eten, Akkoord verhoogt je dagdoel', async ({ page }) => {
  await metPlan(page);
  await metingen(page, i => 68);                       // twee weken precies 68 kg: 0% per week
  await expect(page.locator('#w-adjust')).toBeVisible();
  await expect(page.locator('#w-adjust')).toContainText('langzamer');
  await expect(page.locator('#w-adjust')).toContainText('3.390');   // 2.822 x 1,20
  await page.getByRole('button', { name: 'Akkoord' }).click();
  await expect(page.locator('#w-adjust')).toBeHidden();
  await page.getByRole('navigation').getByRole('button', { name: 'Vandaag' }).click();
  await expect(page.locator('#goal1')).toHaveText('3.390');
  await page.reload();
  await expect(page.locator('#goal1')).toHaveText('3.390');
  await naarVoortgang(page);
  await expect(page.locator('#w-adjust')).toBeHidden();              // pas over twee weken weer een voorstel
});

test('te snel aangekomen: voorstel om minder te eten', async ({ page }) => {
  await metPlan(page);
  await metingen(page, i => 69 - i * 0.15);            // ruim 1 kg per week: 1,5% per week
  await expect(page.locator('#w-adjust')).toContainText('sneller');
  await expect(page.locator('#w-adjust')).toContainText('3.100');   // 2.822 x 1,10
});

test('op schema: geen voorstel, en Zo laten houdt je dagdoel gelijk', async ({ page }) => {
  await metPlan(page);
  await metingen(page, i => 68.3 - i * 0.04);          // 0,28 kg per week: 0,41% per week, binnen 0,25 tot 0,5%
  await expect(page.locator('#w-adjust')).toBeHidden();
  await expect(page.locator('#w-status')).toContainText('op schema');
  await metingen(page, i => 68);
  await page.getByRole('button', { name: 'Zo laten' }).click();
  await expect(page.locator('#w-adjust')).toBeHidden();
  await page.reload();
  await expect(page.locator('#goal1')).toHaveText('3.240');
  await naarVoortgang(page);
  await expect(page.locator('#w-adjust')).toBeHidden();
});
