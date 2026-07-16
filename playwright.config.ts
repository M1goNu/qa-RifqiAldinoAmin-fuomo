import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load variables from .env if present. In CI, env vars are usually injected
// directly by the pipeline, so a missing .env file here is not an error.
dotenv.config();

// base URL is configurable via environment variable instead of being hardcoded,
// so the same suite can target staging/prod/local by only changing BASE_URL.
const BASE_URL = process.env.BASE_URL || 'https://fe-stage.fuomo.id';

// CI is set automatically by GitHub Actions (and most CI providers).
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  expect: {
    timeout: 5 * 1000,
  },

  // Fail the build if someone accidentally leaves `test.only` in the code.
  forbidOnly: isCI,

  // retry flaky tests automatically. More retries in CI where
  // shared runners / network can be noisier than a local machine.
  retries: isCI ? 2 : 1,

  // parallel test execution. Workers are capped in CI to keep
  // the shared runner stable, and left to Playwright's default locally.
  fullyParallel: true,
  workers: isCI ? 2 : undefined,

  // - 'html' -> human-readable report, opened with `npm run report`
  // - 'junit' -> machine-readable XML, consumable by CI dashboards
  // - 'list' -> readable console output while the run is happening
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit-report.xml' }],
  ],

  use: {
    baseURL: BASE_URL,

    // screenshot only when a test fails, keeps report light.
    screenshot: 'only-on-failure',

    // Trace helps debug failed CI runs without needing to reproduce locally.
    trace: 'retain-on-failure',

    // Record video only on failure as well, useful for debugging CI-only issues.
    video: 'retain-on-failure',

    actionTimeout: 10 * 1000,
    navigationTimeout: 15 * 1000,
  },

  // Scenario 4 (bonus): run the same suite against Desktop and Mobile viewports.
  projects: [
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
});
