import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  // Si prova la build vera, la stessa che finisce online.
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: false },
  projects: [
    { name: 'desktop-chrome', use: devices['Desktop Chrome'] },
    { name: 'iphone', use: devices['iPhone 15'] },
    { name: 'iphone-orizzontale', use: devices['iPhone 15 landscape'] },
    { name: 'ipad', use: devices['iPad (gen 7)'] },
    { name: 'android', use: devices['Pixel 7'] },
  ],
});
