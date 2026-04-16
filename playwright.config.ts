import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://localhost:8787',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    // Slow down to help with timing
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: ['**/workout*.spec.ts'],
    },
    {
      name: 'workout',
      use: { ...devices['Desktop Chrome'] },
      testMatch: '**/workout*.spec.ts',
      fullyParallel: false,
      dependencies: ['chromium'],
    },
  ],
  // In CI or pre-push hook, auto-start wrangler dev
  ...(process.env.CI || process.env.E2E_AUTO_SERVER
    ? {
        webServer: {
          command: 'npx wrangler dev --port 8787',
          port: 8787,
          reuseExistingServer: true,
          timeout: 30000,
        },
      }
    : {}),
});
