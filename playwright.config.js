// Instellingen voor Playwright: hoe en waar de tests draaien.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  // Start eerst de app op http://127.0.0.1:5180 voordat de tests beginnen.
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:5180',
    reuseExistingServer: true,
  },

  use: {
    baseURL: 'http://127.0.0.1:5180',
    // Test de app zoals op een telefoon.
    ...devices['iPhone 13'],
    browserName: 'chromium',
  },
});
