import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * The app renders a completely different layout below 768px
 * (src/hooks/use-mobile.tsx MOBILE_BREAKPOINT), and several tender tabs
 * collapse to icon-only labels there. Pin a desktop viewport so the mobile
 * tree never leaks into a run.
 */
const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The suite mutates shared org data (goals, CV sessions). Serial execution
  // keeps those mutations from racing each other.
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.blame.co.za',
    storageState: 'playwright/.auth/user.json',
    viewport: DESKTOP_VIEWPORT,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: DESKTOP_VIEWPORT,
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: DESKTOP_VIEWPORT },
      dependencies: ['setup'],
    },
  ],
});
