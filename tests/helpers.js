// helpers.js
// Hulpjes die meerdere tests gebruiken. Dit is zelf geen test (de naam eindigt niet op .spec.js).
const { expect } = require('@playwright/test');

// De antwoorden die bij het standaardvoorbeeld horen:
// man, 20 jaar, 180 cm, 68 kg, zit veel, traint 3 keer per week, korter dan 1 jaar.
// Plan: 3.240 kcal per dag, 109 g eiwit, 4 eetmomenten (08:00, 12:45, 17:15, 22:00).
const STANDAARD = { goal: 'spier', why: ['sterker'], sex: 'm', work: 'zit', sessions: 3, exp: 'start', days: 3, place: 'gym', time: 45, pain: 'nee', appetite: 'gaatwel', sport: 0, pref: 'any', diet: ['geen'], safety: ['geen'] };

// Slaat het beginscherm over: zet antwoorden en plan direct in het geheugen van de browser,
// zoals de app dat zelf doet na "Start mijn eerste dag". Daarna zie je het scherm Vandaag.
async function metPlan(page, extra = {}) {
  await page.goto('/');
  await page.evaluate(async ({ STANDAARD, extra }) => {
    const { plan } = await import('/js/plan.js');
    const { NEW_ANSWERS } = await import('/js/onboarding.js');
    const answers = { ...NEW_ANSWERS, ...STANDAARD, ...extra };
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem('kcal-app', JSON.stringify({ date, profile: {}, meals: [], answers, plan: plan(answers) }));
  }, { STANDAARD, extra });
  await page.reload();
  await expect(page.locator('#s-vandaag')).toBeVisible();
}

// Loopt alle vragen van het beginscherm door en komt uit bij "Jouw plan".
// Met opties.stopBij = 'trainplan' (of een andere stap) stopt hij eerder.
async function naarPlan(page, training = '3', opties = {}) {
  const o = { leeftijd: null, dagen: '3', plek: 'gym', tijd: '45', pijn: 'nee', ervaring: 'start', eetlust: 'gaatwel', sport: '0', voorkeur: 'any', dieet: 'geen', schema: 'nee', stopBij: null, ...opties };
  // Een getal zelf intypen in plaats van een knop kiezen.
  const typ = (vraag, getal) => page.locator(`#ob [data-single=${vraag}] + .own input`).fill(getal);
  if (!o.alGeopend) await page.goto('/', { waitUntil: 'domcontentloaded' });
  const stap = () => page.locator('#ob .step.on').getAttribute('data-step');
  // Staat Volgende uit, dan faalt de test na 3 seconden in plaats van na een minuut.
  const volgende = async () => {
    const knop = page.locator('#ob .step.on [data-next]');
    // De pagina mag nooit breder zijn dan het scherm (rijen met 3 knoppen duwden hem eerst breder).
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'pagina breder dan het scherm').toBeLessThanOrEqual(page.viewportSize().width);
    await expect(knop, `Volgende staat uit bij stap "${await stap()}"`).toBeEnabled({ timeout: 3000 });
    await knop.click();
  };
  const klaar = async () => o.stopBij && (await stap()) === o.stopBij;
  await volgende();                                                     // welkom
  await page.locator('#ob [data-single=goal] [data-v=spier]').click(); await volgende();
  await page.locator('#ob [data-multi=why] [data-v=sterker]').click(); await volgende();
  await page.locator('#ob [data-single=sex] [data-v=m]').click();
  if (o.leeftijd) await page.locator('#ob [aria-label^="Leeftijd"]').fill(o.leeftijd);
  await volgende();
  await volgende();                                                     // streefgewicht
  await page.locator('#ob [data-single=work] [data-v=zit]').click(); await volgende();
  await page.locator(`#ob [data-single=sessions] [data-v="${training}"]`).click();
  await page.locator(`#ob [data-single=exp] [data-v=${o.ervaring}]`).click(); await volgende();
  if (await klaar()) return;
  if (o.dagenZelf) await typ('days', o.dagenZelf); else await page.locator(`#ob [data-single=days] [data-v="${o.dagen}"]`).click();
  await page.locator(`#ob [data-single=place] [data-v=${o.plek}]`).click();
  if (o.tijdZelf) await typ('time', o.tijdZelf); else await page.locator(`#ob [data-single=time] [data-v="${o.tijd}"]`).click();
  await page.locator(`#ob [data-single=pain] [data-v=${o.pijn}]`).click();
  await page.locator(`#ob [data-single=own] [data-v=${o.schema}]`).click();
  // Zelf samenstellen: o.perDag = [['knie','duwH'], ...], één lijstje oefeningen per trainingsdag.
  for (const [i, dag] of (o.perDag || []).entries()) for (const k of dag) await page.locator(`#ob [data-day="${i}"] [data-v=${k}]`).click();
  await volgende();
  await volgende();                                                     // ritme
  await page.locator(`#ob [data-single=appetite] [data-v=${o.eetlust}]`).click();
  await page.locator(`#ob [data-single=sport] [data-v="${o.sport}"]`).click();
  if (o.plek === 'gym') await page.locator(`#ob [data-single=pref] [data-v=${o.voorkeur}]`).click();
  await volgende();                                                   // leefstijl
  await page.locator(`#ob [data-multi=diet] [data-v=${o.dieet}]`).click(); await volgende();
  await page.locator('#ob [data-multi=safety] [data-v=geen]').click(); await volgende();
  await expect(page.locator('#ob .step.on')).toHaveAttribute('data-step', 'plan');
  await expect(page.locator('#ob [data-step=plan]')).not.toContainText(/undefined|NaN/);
}

// Voert zelf eten in via de + knop. eiwit mag leeg blijven.
async function voegToe(page, naam, kcal, eiwit = '') {
  await page.getByRole('button', { name: 'Eten toevoegen' }).first().click();
  await page.getByRole('button', { name: 'Zelf invoeren' }).click();
  await page.getByLabel('Wat at je?').fill(naam);
  await page.getByLabel('Kcal', { exact: true }).fill(String(kcal));
  if (eiwit !== '') await page.getByLabel('Eiwit in gram').fill(String(eiwit));
  await page.getByRole('button', { name: 'Bewaar' }).click();
}

module.exports = { STANDAARD, metPlan, naarPlan, voegToe };
