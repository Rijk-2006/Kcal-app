// Tests voor beloningen: mijlpalen en reeksen, zonder druk of straf.
const { test, expect } = require('@playwright/test');
const { metPlan, voegToe } = require('./helpers');

let fouten = [];
test.beforeEach(({ page }) => { fouten = []; page.on('pageerror', e => fouten.push(e.message)); });
test.afterEach(() => expect(fouten, 'fouten op de pagina').toEqual([]));

const naarVoortgang = page => page.getByRole('navigation').getByRole('button', { name: 'Voortgang' }).click();
// Zet bewaarde gegevens klaar. velden(dag) krijgt een functie die van 'dagen geleden' een datum maakt.
async function zet(page, f) {
  await page.evaluate(f => {
    const dag = i => { const x = new Date(); x.setDate(x.getDate() - i); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const d = JSON.parse(localStorage.getItem('kcal-app'));
    Object.assign(d, eval(f)(dag));
    localStorage.setItem('kcal-app', JSON.stringify(d));
  }, f.toString());
  await page.reload();
  await naarVoortgang(page);
}

test('nieuw: nog geen mijlpalen, en niets negatiefs', async ({ page }) => {
  await metPlan(page);
  await naarVoortgang(page);
  await expect(page.locator('#rw-total')).toHaveText('0');
  await expect(page.locator('#rw-list .earned')).toHaveCount(0);
  await expect(page.locator('#rw-list li')).not.toHaveCount(0);
});

test('je eerste eten geeft de eerste mijlpaal, en die blijft', async ({ page }) => {
  await metPlan(page);
  await voegToe(page, 'Kwark', 180, 20);
  await expect(page.locator('#toast')).toContainText('Mijlpaal');
  await page.reload();
  await naarVoortgang(page);
  await expect(page.locator('#rw-total')).toHaveText('1');
  await expect(page.locator('#rw-list .earned')).toHaveCount(1);
});

test('7 dagen op rij bijgehouden: reeks van 7, ook als je vandaag nog niets invulde', async ({ page }) => {
  await metPlan(page);
  await zet(page, dag => ({ logged: [1, 2, 3, 4, 5, 6, 7].map(dag) }));
  await expect(page.locator('#rw-streak')).toHaveText('7');
  await expect(page.locator('#rw-list .earned')).toHaveCount(3);       // eerste dag, 7 dagen bijgehouden, 7 dagen op rij
});

test('een gat in je reeks: geen straf, je mijlpalen en je totaal blijven', async ({ page }) => {
  await metPlan(page);
  await zet(page, dag => ({ logged: [1, 2, 3, 4, 5, 6, 7].map(dag) }));
  await zet(page, dag => ({ logged: [3, 4, 5, 6, 7, 8, 9].map(dag) }));  // eergisteren voor het laatst
  await expect(page.locator('#rw-streak')).toHaveText('0');
  await expect(page.locator('#rw-total')).toHaveText('7');
  await expect(page.locator('#rw-list .earned')).toHaveCount(3);
  await expect(page.locator('#s-voortgang')).not.toContainText(/verbroken|kwijt|helaas|mislukt/i);
});

test('1 kg aangekomen (weekgemiddelde) is een mijlpaal', async ({ page }) => {
  await metPlan(page);
  await zet(page, dag => ({ weights: Array.from({ length: 15 }, (_, i) => ({ d: dag(i), kg: Math.round((69.5 - i * 0.1) * 10) / 10 })) }));
  await expect(page.locator('#rw-list .earned', { hasText: '1 kg' })).toHaveCount(1);
  await expect(page.locator('#rw-list .earned', { hasText: 'halverwege' })).toHaveCount(0);
});

// Oudere gegevens hebben nog geen 'logged': dan tellen de dagen waarop je woog.
test('oude gegevens zonder lijst met dagen: wegingen tellen mee', async ({ page }) => {
  await metPlan(page);
  await zet(page, dag => ({ weights: [{ d: dag(2), kg: 68 }, { d: dag(1), kg: 68.2 }] }));
  await expect(page.locator('#rw-total')).toHaveText('2');
  await expect(page.locator('#rw-streak')).toHaveText('2');
});
