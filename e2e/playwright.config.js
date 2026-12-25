// End-to-end tests for the NovaFit site. Run: cd e2e && npm install && npm test
const { defineConfig, devices } = require('@playwright/test');
const chrome = d => ({ ...d, browserName: 'chromium', defaultBrowserType: 'chromium' });
module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off', actionTimeout: 10_000 },
  projects: [
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'laptop-1366', use: { viewport: { width: 1366, height: 768 } } },
    { name: 'small-laptop-1280x650', use: { viewport: { width: 1280, height: 650 } } },
    { name: 'ipad', use: chrome(devices['iPad (gen 7)']) },
    { name: 'iphone-13', use: chrome(devices['iPhone 13']) },
    { name: 'iphone-se', use: chrome(devices['iPhone SE']) },
    { name: 'pixel-7', use: chrome(devices['Pixel 7']) }
  ],
  webServer: { command: 'python3 -m http.server 4173 -d ..', port: 4173, reuseExistingServer: true }
});
