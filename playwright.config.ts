import { defineConfig, devices } from '@playwright/test';

// Testler derlenmiş siteye (dist) karşı çalışır: önce `npm run build`.
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  // Dizüstünü yormamak için en fazla 2 paralel tarayıcı (çok sayıda Chrome bir kez sistemi kilitledi).
  workers: 2,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4322', channel: 'chrome' },
  webServer: {
    command: 'npx astro preview --port 4322',
    url: 'http://localhost:4322/',
    reuseExistingServer: false,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome', viewport: { width: 390, height: 844 } } },
  ],
});
