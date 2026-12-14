// Maakt PNG-icoontjes van tools/icon.svg met de Playwright-browser.
// Gebruik: node tools/make-icons.js
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const svg = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
  const browser = await chromium.launch();
  for (const size of [512, 192, 180]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
    await page.screenshot({ path: path.join(__dirname, '..', 'app', 'icons', `icon-${size}.png`) });
    await page.close();
  }
  await browser.close();
  console.log('Icoontjes gemaakt in app/icons');
})();
