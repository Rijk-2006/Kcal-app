// Tests voor het beginscherm (onboarding-test.html).
const { test, expect } = require('@playwright/test');
test.setTimeout(60000);
// Google Fonts niet laden: anders hangt page.goto soms op een trage internetverbinding.
test.beforeEach(({ page }) => page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()));

// Loopt alle vragen door met standaardantwoorden en komt uit bij "Jouw plan".
async function naarPlan(page, training = '3', opties = {}) {
  const o = { leeftijd: null, dagen: '3', plek: 'gym', tijd: '45', pijn: 'nee', ervaring: 'start', eetlust: 'gaatwel', sport: '0', voorkeur: 'any', ...opties };
  await page.goto('/onboarding-test.html', { waitUntil: 'domcontentloaded' });
  const volgende = () => page.locator('.step.on [data-next]').click();
  await volgende();                                                     // welkom
  await page.locator('[data-single=goal] [data-v=spier]').click(); await volgende();
  await page.locator('[data-multi=why] [data-v=sterker]').click(); await volgende();
  await page.locator('[data-single=sex] [data-v=m]').click();
  if (o.leeftijd) await page.locator('[aria-label^="Leeftijd"]').fill(o.leeftijd);
  await volgende();
  await volgende();                                                     // streefgewicht
  await page.locator('[data-single=work] [data-v=zit]').click(); await volgende();
  await page.locator(`[data-single=sessions] [data-v="${training}"]`).click();
  await page.locator(`[data-single=exp] [data-v=${o.ervaring}]`).click(); await volgende();
  await page.locator(`[data-single=days] [data-v="${o.dagen}"]`).click();
  await page.locator(`[data-single=place] [data-v=${o.plek}]`).click();
  await page.locator(`[data-single=time] [data-v="${o.tijd}"]`).click();
  await page.locator(`[data-single=pain] [data-v=${o.pijn}]`).click(); await volgende();
  await volgende();                                                     // ritme
  await page.locator(`[data-single=appetite] [data-v=${o.eetlust}]`).click();
  await page.locator(`[data-single=sport] [data-v="${o.sport}"]`).click();
  if (o.plek === 'gym') await page.locator(`[data-single=pref] [data-v=${o.voorkeur}]`).click();
  // De pagina mag nooit breder zijn dan het scherm (rijen met 3 knoppen duwden hem eerst breder).
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await volgende();                                                   // leefstijl
  await page.locator('[data-multi=diet] [data-v=geen]').click(); await volgende();
  await page.locator('[data-multi=safety] [data-v=geen]').click(); await volgende();
  await expect(page.locator('.step.on')).toHaveAttribute('data-step', 'plan');
}

test('kaarten in het plan raken elkaar nooit', async ({ page }) => {
  await naarPlan(page);
  // Klap alle "Waarom?"-blokken open, want dan veranderen de hoogtes.
  for (const knop of await page.locator('#you .why-btn, #tp .why-btn, #facts .fact > button, #day .why-btn').all()) await knop.click();
  await page.waitForTimeout(500);

  const kaarten = page.locator('#you, #tp, #facts > .fact, #day, .promise');
  const vakken = await kaarten.evaluateAll(els => els.map(e => {
    const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, naam: e.querySelector('.v, b')?.textContent };
  }));
  expect(vakken.length).toBeGreaterThan(3);
  for (let i = 1; i < vakken.length; i++) {
    const ruimte = vakken[i].top - vakken[i - 1].bottom;
    expect(ruimte, `ruimte tussen "${vakken[i - 1].naam}" en "${vakken[i].naam}"`).toBeGreaterThanOrEqual(8);
  }
});

test('het plan klopt voor het standaardvoorbeeld', async ({ page }) => {
  await naarPlan(page);
  // 68 kg, 180 cm, 20 jaar, man: rust 1710, x 1,65 = 2822, + 15% = 3245, afgerond 3240
  await expect(page.locator('#p-kcal')).toHaveText('3.240', { timeout: 3000 });
});

test('wie niet traint, krijgt trainingsadvies en een kleiner overschot', async ({ page }) => {
  await naarPlan(page, '0');
  await expect(page.locator('#you')).toContainText('Begin met krachttraining');
  await expect(page.locator('#tp')).toContainText('Hele lichaam');
  // rust 1710 x 1,45 = 2480, + 10% = 2728, afgerond 2730
  await expect(page.locator('#p-kcal')).toHaveText('2.730', { timeout: 3000 });
});

test('iemand van 70 krijgt balans en rustige oefeningen, geen zware stang', async ({ page }) => {
  await naarPlan(page, '0', { leeftijd: '70', plek: 'gym' });
  await expect(page.locator('#tp')).toContainText('Balans');
  await expect(page.locator('#tp')).toContainText('Beenpers');
  await expect(page.locator('#tp')).not.toContainText('Squat met stang');
  await expect(page.locator('#you')).toContainText('Kracht én balans');
});

test('een ervaren 22-jarige met 4 dagen krijgt boven/onder met vrije gewichten', async ({ page }) => {
  await naarPlan(page, '5', { leeftijd: '22', dagen: '4', plek: 'gym', ervaring: 'pro', tijd: '60' });
  await expect(page.locator('#tp')).toContainText('Bovenlichaam');
  await expect(page.locator('#tp')).toContainText('Bankdrukken');
  await expect(page.locator('#tp')).not.toContainText('Balans');
});

test('thuis zonder spullen geeft alleen oefeningen zonder materiaal', async ({ page }) => {
  await naarPlan(page, '0', { plek: 'thuis' });
  await expect(page.locator('#tp')).toContainText('thuis zonder spullen');
  await expect(page.locator('#tp')).not.toContainText('machine');
  await expect(page.locator('#tp')).not.toContainText('halter');
});

test('wie snel vol zit, krijgt tips om slim meer te eten', async ({ page }) => {
  await naarPlan(page, '3', { eetlust: 'lastig' });
  await expect(page.locator('#you')).toContainText('Slim meer eten');
});

test('wie ook sport, heeft een hoger dagdoel', async ({ page }) => {
  await naarPlan(page, '3', { sport: '3' });
  await expect(page.locator('#you')).toContainText('Je sport ook nog');
  // PAL 1,45 + 0,2 + 0,1 = 1,75: 1710 x 1,75 = 2992, + 15% = 3441, afgerond 3440
  await expect(page.locator('#p-kcal')).toHaveText('3.440', { timeout: 3000 });
});
