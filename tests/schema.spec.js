// schema.spec.js
// Stappenplan 6: je eigen trainingsschema. De app vraagt "Heb je al een eigen schema?"
// en geeft alleen een tip als een spiergroep minder dan 2 keer per week aan bod komt (WHO 2020, ACSM 2026).
const { test, expect } = require('@playwright/test');
const { naarPlan, metPlan } = require('./helpers');

test('de vraag staat in het beginscherm en Volgende blijft uit tot je kiest', async ({ page }) => {
  await naarPlan(page, '3', { stopBij: 'trainplan' });
  await expect(page.locator('#ob .step.on')).toContainText('Heb je al een eigen schema?');
  await page.locator('#ob [data-single=days] [data-v="3"]').click();
  await page.locator('#ob [data-single=place] [data-v=gym]').click();
  await page.locator('#ob [data-single=time] [data-v="45"]').click();
  await page.locator('#ob [data-single=pain] [data-v=nee]').click();
  await expect(page.locator('#ob .step.on [data-next]')).toBeDisabled();
  await page.locator('#ob [data-single=own] [data-v=fb]').click();
  await expect(page.locator('#ob .step.on [data-next]')).toBeEnabled();
});

test('push/pull/legs op 3 dagen: elke spiergroep 1 keer, dus een tip', async ({ page }) => {
  await naarPlan(page, '3', { schema: 'ppl', ervaring: 'mid' });
  const tp = page.locator('#ob .tp');
  await expect(tp).toContainText('Push');
  await expect(tp).toContainText('Pull');
  await expect(tp).toContainText('Benen');
  await expect(page.locator('#ob .tp .tip')).toBeVisible();
  await expect(page.locator('#ob .tp .tip')).toContainText('Borst');
});

test('full body op 3 dagen en upper/lower op 4 dagen: geen tip', async ({ page }) => {
  await naarPlan(page, '3', { schema: 'fb', ervaring: 'mid' });
  await expect(page.locator('#ob .tp .tip')).toHaveCount(0);
  await naarPlan(page, '3', { schema: 'ul', ervaring: 'mid', dagen: '4' });
  await expect(page.locator('#ob .tp')).toContainText('Bovenlichaam');
  await expect(page.locator('#ob .tp .tip')).toHaveCount(0);
});

test('zelf samenstellen: oefeningen per dag kiezen, tip noemt wat te weinig aan bod komt', async ({ page }) => {
  await naarPlan(page, '3', { stopBij: 'trainplan' });
  await page.locator('#ob [data-single=days] [data-v="2"]').click();
  await page.locator('#ob [data-single=place] [data-v=gym]').click();
  await page.locator('#ob [data-single=time] [data-v="45"]').click();
  await page.locator('#ob [data-single=pain] [data-v=nee]').click();
  await page.locator('#ob [data-single=own] [data-v=zelf]').click();
  await expect(page.locator('#ob [data-day]')).toHaveCount(2);
  await page.locator('#ob [data-day="0"] [data-v=knie]').click();
  await expect(page.locator('#ob .step.on [data-next]')).toBeDisabled();   // dag 2 is nog leeg
  await naarPlan(page, '3', { schema: 'zelf', dagen: '2', ervaring: 'mid', perDag: [['knie', 'duwH', 'trekH'], ['knie', 'duwH', 'trekV']] });
  const tip = page.locator('#ob .tp .tip');
  await expect(tip).toBeVisible();
  await expect(tip).toContainText('Romp');
  await expect(tip).not.toContainText('Borst');
  await expect(page.locator('#ob .tp')).toContainText('Dag 1');
});

test('oude antwoorden zonder eigen schema laden nog en geven het gewone schema', async ({ page }) => {
  await metPlan(page);
  const tr = await page.evaluate(async () => {
    const { buildTraining } = await import('/js/plan.js');
    const old = JSON.parse(localStorage.getItem('kcal-app')).answers;
    delete old.own; delete old.ownDays;
    return buildTraining(old);
  });
  expect(tr.split).toBe('heel');
  expect(tr.low).toEqual([]);
  await page.locator('nav [data-go=plan]').click();
  await expect(page.locator('.tp')).toContainText('Hele lichaam');
});
