// Tests voor het beginscherm (onboarding-test.html).
const { test, expect } = require('@playwright/test');
test.setTimeout(60000);

// Elke JavaScript-fout op de pagina laat de test meteen falen, met de foutmelding erbij.
let fouten = [];
test.beforeEach(({ page }) => { fouten = []; page.on('pageerror', e => fouten.push(e.message)); });
test.afterEach(() => expect(fouten, 'fouten op de pagina').toEqual([]));

// Loopt alle vragen door met standaardantwoorden en komt uit bij "Jouw plan".
async function naarPlan(page, training = '3', opties = {}) {
  const o = { leeftijd: null, dagen: '3', plek: 'gym', tijd: '45', pijn: 'nee', ervaring: 'start', eetlust: 'gaatwel', sport: '0', voorkeur: 'any', dieet: 'geen', ...opties };
  // Een getal zelf intypen in plaats van een knop kiezen.
  const typ = (vraag, getal) => page.locator(`[data-single=${vraag}] + .own input`).fill(getal);
  await page.goto('/onboarding-test.html', { waitUntil: 'domcontentloaded' });
  // Staat Volgende uit, dan faalt de test na 3 seconden in plaats van na een minuut.
  const volgende = async () => {
    const knop = page.locator('.step.on [data-next]');
    // De pagina mag nooit breder zijn dan het scherm (rijen met 3 knoppen duwden hem eerst breder).
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'pagina breder dan het scherm').toBeLessThanOrEqual(page.viewportSize().width);
    await expect(knop, `Volgende staat uit bij stap "${await page.locator('.step.on').getAttribute('data-step')}"`).toBeEnabled({ timeout: 3000 });
    await knop.click();
  };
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
  if (o.dagenZelf) await typ('days', o.dagenZelf); else await page.locator(`[data-single=days] [data-v="${o.dagen}"]`).click();
  await page.locator(`[data-single=place] [data-v=${o.plek}]`).click();
  if (o.tijdZelf) await typ('time', o.tijdZelf); else await page.locator(`[data-single=time] [data-v="${o.tijd}"]`).click();
  await page.locator(`[data-single=pain] [data-v=${o.pijn}]`).click(); await volgende();
  await volgende();                                                     // ritme
  await page.locator(`[data-single=appetite] [data-v=${o.eetlust}]`).click();
  await page.locator(`[data-single=sport] [data-v="${o.sport}"]`).click();
  if (o.plek === 'gym') await page.locator(`[data-single=pref] [data-v=${o.voorkeur}]`).click();
  await volgende();                                                   // leefstijl
  await page.locator(`[data-multi=diet] [data-v=${o.dieet}]`).click(); await volgende();
  await page.locator('[data-multi=safety] [data-v=geen]').click(); await volgende();
  await expect(page.locator('.step.on')).toHaveAttribute('data-step', 'plan');
  await expect(page.locator('[data-step=plan]')).not.toContainText(/undefined|NaN/);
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
  // Top 3 bovenaan: kcal, eiwit en training
  await expect(page.locator('#top3 li')).toHaveCount(3);
  await expect(page.locator('#top3')).toContainText('3.240');
  await expect(page.locator('#top3')).toContainText('trainen per week');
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

test('10 minuten zelf invullen geeft een kort schema met tijdwinst-tip', async ({ page }) => {
  await naarPlan(page, '3', { tijdZelf: '10' });
  await expect(page.locator('#tp')).toContainText('ongeveer 10 minuten');
  await expect(page.locator('#tp .s').first().locator('li')).toHaveCount(3);
  await expect(page.locator('#tp')).toContainText('Weinig tijd?');
});

test('1 dag per week geeft meer sets en het advies voor een tweede dag', async ({ page }) => {
  await naarPlan(page, '1', { dagenZelf: '1' });
  await expect(page.locator('#you')).toContainText('1 keer per week werkt ook');
  await expect(page.locator('#tp .s')).toHaveCount(1);
  await expect(page.locator('#tp')).toContainText('4 sets');
});

test('een getal buiten de grenzen houdt de knop Volgende uit', async ({ page }) => {
  await page.goto('/onboarding-test.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => show([...document.querySelectorAll('.step')].findIndex(s => s.dataset.step === 'trainplan')));
  await page.locator('[data-single=time] + .own input').fill('500');
  await expect(page.locator('[data-single=time] + .own .err')).toBeVisible();
  await expect(page.locator('.step.on [data-next]')).toBeDisabled();
});

test('wie opnieuw begint, hoort dat zijn kracht snel terugkomt', async ({ page }) => {
  await naarPlan(page, '3', { ervaring: 'terug' });
  await expect(page.locator('#you')).toContainText('Je kracht komt snel terug');
});

test('veganisten krijgen tips voor plantaardig eiwit', async ({ page }) => {
  await naarPlan(page, '3', { dieet: 'vegan' });
  await expect(page.locator('#you')).toContainText('Plantaardig eiwit werkt ook');
});

test('sterker worden: zware eerste oefening voor ervaren sporters, niet voor beginners', async ({ page }) => {
  await naarPlan(page, '5', { leeftijd: '22', ervaring: 'pro' });
  await expect(page.locator('#tp')).toContainText('Sterker worden');
  await naarPlan(page, '3');   // beginner
  await expect(page.locator('#tp')).not.toContainText('Sterker worden');
});

// Rekent het plan uit voor honderden combinaties en controleert dat alles bij elkaar past.
test('elk plan past bij de persoon, voor alle combinaties', async ({ page }) => {
  await page.goto('/onboarding-test.html', { waitUntil: 'domcontentloaded' });
  const fouten = await page.evaluate(() => {
    const uit = [];
    const patroon = naam => Object.keys(EX).find(k => Object.values(EX[k]).some(lv => lv.includes(naam)));
    const stang = ['Squat met stang', 'Bankdrukken', 'Roemeense deadlift'];
    for (const age of [20, 50, 70]) for (const exp of ['start', 'mid', 'pro', 'terug']) for (const sessions of [0, 3])
    for (const days of [1, 2, 3, 4, 5, 6, 7]) for (const time of [10, 20, 30, 60]) for (const place of ['gym', 'thuisgewicht', 'thuis']) for (const pain of ['nee', 'ja']) {
      const a = { ...A, age, exp, sessions, days, time, place, pain, pref: 'any', why: ['sterker'], goal: 'spier', sex: 'm', work: 'zit', sport: 0, meals: 4 };
      const naam = JSON.stringify({ age, exp, sessions, days, time, place, pain });
      const tr = buildTraining(a), p = plan(a);
      const alle = tr.sessions.flatMap(s => s.ex), pat = alle.map(patroon);
      const beginner = exp === 'start' || sessions === 0;
      if (!pat.some(k => k.startsWith('duw')) || !pat.some(k => k.startsWith('trek')) || !pat.some(k => ['knie', 'heup', 'been1'].includes(k))) uit.push(naam + ': mist duwen, trekken of benen');
      if (age >= 65 && (!tr.sessions.every(s => s.balance) || alle.some(e => stang.includes(e)))) uit.push(naam + ': 65+ zonder balans of met een stang');
      if ((beginner || age >= 65 || pain === 'ja') && alle.some(e => !Object.values(EX).some(x => x[place][0] === e))) uit.push(naam + ': te moeilijke oefening');
      if (beginner && tr.days > 3) uit.push(naam + ': beginner met meer dan 3 krachtdagen');
      if (tr.strong && tr.reps !== '6–12') uit.push(naam + ': sterker worden (80%) past niet bij ' + tr.reps + ' herhalingen');
      for (const groep of [['duwH', 'duwV'], ['trekH', 'trekV'], ['knie', 'heup', 'been1']]) if (pat.filter(k => groep.includes(k)).length * tr.sets < 4) uit.push(naam + ': minder dan 4 sets per week voor ' + groep[0]);
      if ([p.kcal, p.protein, tr.sets].some(n => !Number.isFinite(n)) || alle.some(e => !e)) uit.push(naam + ': leeg getal of oefening');
    }
    return uit;
  });
  expect(fouten.slice(0, 10), `${fouten.length} combinaties kloppen niet`).toEqual([]);
});
