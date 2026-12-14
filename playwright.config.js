// Instellingen voor Playwright: hoe en waar de tests draaien.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  // De tests starten hun eigen server op poort 5181 en stoppen hem daarna weer.
  // Niet 5180: daar kan jouw eigen 'npm start' al draaien.
  webServer: {
    command: 'node server.js 5181',
    url: 'http://127.0.0.1:5181',
    reuseExistingServer: false,
  },

  use: {
    baseURL: 'http://127.0.0.1:5181',
    // Test de app zoals op een telefoon.
    ...devices['iPhone 13'],
    browserName: 'chromium',
    // Service worker uit: die liet tests soms vastlopen. Alleen de offline-test zet hem aan.
    serviceWorkers: 'block',
  },
});
