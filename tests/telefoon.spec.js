// Tests voor de telefoon-versie: kan de app geïnstalleerd worden en werkt hij offline?
const { test, expect } = require('@playwright/test');
const { metPlan } = require('./helpers');

test('de app heeft een manifest met naam en icoon', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(href)).json();
  expect(manifest.name).toBe('Opbouw');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.length).toBeGreaterThan(0);
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });   // hier is de service worker juist nodig

test('de app opent ook zonder internet', async ({ page, context }) => {
  await metPlan(page);
  // Wacht tot de service worker klaar is met het opslaan van de bestanden.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();   // nu regelt de service worker het laden

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#left')).toHaveText('3.240');
  await context.setOffline(false);
});
});
