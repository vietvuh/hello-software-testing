import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './src/auth/auth.paths';
import { env } from './src/config/env';

// On a failure Playwright writes a snapshot of the page to `error-context.md`, also with traces
// and screenshots off. A signed-in page holds the user's name and e-mail address, so it is off.
process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1';

const api = { baseURL: env.apiBaseUrl };

const ui = {
  ...devices['Desktop Chrome'],
  baseURL: env.appBaseUrl,
  trace: 'retain-on-failure' as const,
  screenshot: 'only-on-failure' as const,
};

// Cookie rules differ per browser engine, so silent login also runs outside Chromium (FT-13).
const otherBrowsers = Object.entries({ firefox: 'Desktop Firefox', webkit: 'Desktop Safari' });
const silentLogin = '**/silent-login.spec.ts';

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
  projects: [
    // 1. Log in once through the browser (Authorization Code flow).
    //    No trace or screenshot: they would record the password.
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...ui, trace: 'off', screenshot: 'off' },
    },

    // 2. Functional (API) tests, no browser.
    { name: 'api-public', testDir: './tests/api/public', use: api },
    { name: 'api-auth', testDir: './tests/api/secured', use: api, dependencies: ['setup'] },

    // 3. E2E (UI) tests.
    { name: 'e2e-public', testDir: './tests/e2e/public', use: ui },
    {
      name: 'e2e-auth',
      testDir: './tests/e2e/secured',
      use: { ...ui, storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },

    // 4. The silent-login cases in the other engines.
    ...otherBrowsers.flatMap(([browser, device]) => [
      {
        name: `e2e-public-${browser}`,
        testDir: './tests/e2e/public',
        testMatch: silentLogin,
        use: { ...ui, ...devices[device] },
      },
      {
        name: `e2e-auth-${browser}`,
        testDir: './tests/e2e/secured',
        testMatch: silentLogin,
        use: { ...ui, ...devices[device] },
        dependencies: ['setup'],
      },
    ]),
  ],
});
