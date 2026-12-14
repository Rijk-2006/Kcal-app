// Controleert of de online versie werkt, ook zonder internet.
const { chromium, devices } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await context.newPage();
  await page.goto('https://rijk-2006.github.io/Kcal-app/');
  const sw = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return r.scope; });
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  const left = await page.locator('#left').textContent();
  console.log('service worker:', sw, '| offline geladen, teller:', left);
  await browser.close();
})().catch(e => { console.error('FOUT:', e.message); process.exit(1); });
