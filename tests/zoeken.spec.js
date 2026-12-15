// Tests voor eten zoeken en barcodes via Open Food Facts.
// We praten niet echt met Open Food Facts: de test geeft zelf een antwoord (page.route).
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

let fouten = [];
test.beforeEach(({ page }) => { fouten = []; page.on('pageerror', e => fouten.push(e.message)); });
test.afterEach(() => expect(fouten, 'fouten op de pagina').toEqual([]));

const KWARK = { code: '8710400377665', product_name: 'Volle kwark', brands: 'Albert Heijn', serving_quantity: 150, nutriments: { 'energy-kcal_100g': 121, proteins_100g: 8 } };
const ZONDER_KCAL = { code: '1234567890128', product_name: 'Raar product', brands: 'X', nutriments: {} };

async function nepOFF(page, { zoek = [KWARK, ZONDER_KCAL], product = KWARK, fout = false } = {}) {
  await page.route('https://world.openfoodfacts.org/**', route => {
    if (fout) return route.abort();
    const url = route.request().url();
    if (url.includes('/cgi/search.pl')) return route.fulfill({ json: { count: zoek.length, products: zoek } });
    const code = url.match(/product\/(\d+)/)?.[1];
    return route.fulfill({ json: product && product.code === code ? { status: 1, product } : { status: 0, status_verbose: 'product not found' } });
  });
}
const kies = async (page, naam) => { await page.getByRole('button', { name: 'Eten toevoegen' }).first().click(); await page.getByRole('button', { name: naam }).click(); };

test('zoeken: kies een product, vul de gram in, en het telt mee', async ({ page }) => {
  await metPlan(page); await nepOFF(page);
  await kies(page, 'Zoeken');
  await page.getByLabel('Zoek een product').fill('volle kwark');
  await page.getByRole('button', { name: 'Zoek', exact: true }).click();
  await expect(page.locator('#z-results li')).toHaveCount(2);
  await expect(page.locator('#z-results')).toContainText('121 kcal per 100 g');
  await expect(page.locator('#z-results li', { hasText: 'Raar product' })).toContainText('Geen kcal bekend');
  await page.locator('#z-results li', { hasText: 'Volle kwark' }).click();
  await expect(page.getByLabel('Hoeveel gram?')).toHaveValue('150');          // de portie van het etiket
  await expect(page.locator('#z-sum')).toContainText('182 kcal');               // 150 g x 121 / 100
  await expect(page.locator('#z-sum')).toContainText('12 g eiwit');            // 150 g x 8 / 100
  await page.getByRole('button', { name: 'Toevoegen', exact: true }).click();
  await expect(page.locator('#s-vandaag')).toBeVisible();
  await expect(page.locator('#left')).toHaveText('3.058');                     // 3240 - 182
  await expect(page.locator('#log')).toContainText('Volle kwark');
  await page.reload();
  await expect(page.locator('#left')).toHaveText('3.058');
});

test('barcode intypen vindt het product', async ({ page }) => {
  await metPlan(page); await nepOFF(page);
  await kies(page, 'Barcode');
  await page.getByLabel('Barcodenummer').fill('8710400377665');
  await page.getByRole('button', { name: 'Zoek nummer' }).click();
  await expect(page.locator('#z-pick')).toContainText('Volle kwark');
  await page.getByLabel('Hoeveel gram?').fill('100');
  await page.getByRole('button', { name: 'Toevoegen', exact: true }).click();
  await expect(page.locator('#left')).toHaveText('3.119');                     // 3240 - 121
});

test('barcode van een foto lezen (werkt ook in Safari op de iPhone)', async ({ page }) => {
  await metPlan(page); await nepOFF(page);
  // Teken een echte EAN-13-barcode als plaatje (met de standaard codetabellen van EAN-13).
  const png = await page.evaluate(code => {
    const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
    const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
    const R = L.map(c => [...c].map(b => b === '1' ? '0' : '1').join(''));
    const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
    const d = [...code].map(Number), par = PAR[d[0]];
    const bits = '101' + d.slice(1, 7).map((x, i) => (par[i] === 'L' ? L : G)[x]).join('') + '01010' + d.slice(7).map(x => R[x]).join('') + '101';
    const c = document.createElement('canvas'); c.width = bits.length * 3 + 60; c.height = 160;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    [...bits].forEach((b, i) => { if (b === '1') g.fillRect(30 + i * 3, 30, 3, 100); });
    return c.toDataURL('image/png').split(',')[1];
  }, '8710400377665');
  await kies(page, 'Barcode');
  await page.locator('#z-photo').setInputFiles({ name: 'barcode.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.getByLabel('Barcodenummer')).toHaveValue('8710400377665');
  await expect(page.locator('#z-pick')).toContainText('Volle kwark');
});

test('niet gevonden: de app zegt het eerlijk en je kunt het zelf invoeren', async ({ page }) => {
  await metPlan(page); await nepOFF(page, { product: null });
  await kies(page, 'Barcode');
  await page.getByLabel('Barcodenummer').fill('8712345678906');
  await page.getByRole('button', { name: 'Zoek nummer' }).click();
  await expect(page.locator('#z-msg')).toContainText('niet gevonden');
  await page.locator('#z-msg').getByRole('button', { name: 'Zelf invoeren' }).click();
  await expect(page.locator('#food')).toHaveClass(/show/);
});

test('geen internet: een duidelijke melding, geen fout', async ({ page }) => {
  await metPlan(page); await nepOFF(page, { fout: true });
  await kies(page, 'Zoeken');
  await page.getByLabel('Zoek een product').fill('kwark');
  await page.getByRole('button', { name: 'Zoek', exact: true }).click();
  await expect(page.locator('#z-msg')).toContainText('Geen verbinding');
});

test('de app zegt eerlijk dat zoeken via Open Food Facts gaat', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ob .trust')).toContainText('Open Food Facts');
  await metPlan(page);
  await kies(page, 'Zoeken');
  await expect(page.locator('#s-zoek')).toContainText('Open Food Facts');
});
