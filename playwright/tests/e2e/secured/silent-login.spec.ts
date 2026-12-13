// Silent login on the real tenant. Cases: docs/test/FT-13/test-cases/
// Token values are never put into an assertion: a failure would print them.
import { env } from '../../../src/config/env';
import { expect, test } from '../../../src/fixtures/ui.fixture';
import { browserStorage } from '../../../src/ui/flows/browser-storage';
import { logIn, type Login } from '../../../src/ui/flows/log-in';
import { TopBar } from '../../../src/ui/components/top-bar';
import type { BrowserContext, Request } from '@playwright/test';

// Start signed out, whatever the setup project saved. Traces and pictures would record the
// password and the tokens. One at a time, to spare the Auth0 rate limit.
test.use({
  storageState: { cookies: [], origins: [] },
  trace: 'off',
  video: 'off',
  screenshot: 'off',
});
test.describe.configure({ mode: 'default' });

/** Every request the whole browser sends to the tenant from now on. */
function auth0Requests(context: BrowserContext): Request[] {
  const seen: Request[] = [];
  context.on('request', (request) => {
    if (new URL(request.url()).host === env.auth0Domain) seen.push(request);
  });
  return seen;
}

const hintCookies = async (context: BrowserContext) =>
  (await context.cookies(env.appBaseUrl)).filter((c) => c.name.endsWith('is.authenticated'));

const responseModes = (requests: Request[]) =>
  requests
    .map((request) => new URL(request.url()))
    .filter((url) => url.pathname === '/authorize')
    .map((url) => url.searchParams.get('response_mode'));

test('TC-SILENT-10 a reload keeps the user signed in @e2e', async ({ page, context, topBar }) => {
  await logIn(page);
  const requests = auth0Requests(context);

  await page.reload();

  await expect(topBar.logout()).toBeVisible();
  await expect(page).toHaveURL(env.redirectUri);
  // "web_message" alone: the hidden check. With "query": the browser needed the full page (OQ-13).
  test.info().annotations.push({
    type: 'silent-login-path',
    description: responseModes(requests).join(' then '),
  });
});

test.describe('TC-SILENT-11 a new tab is signed in', () => {
  for (const path of ['/', '/#/login']) {
    test(`TC-SILENT-11 a new tab on ${path} restores the session @e2e`, async ({
      page,
      context,
    }) => {
      await logIn(page);
      const tab = await context.newPage();

      await tab.goto(path);

      await expect(new TopBar(tab).logout()).toBeVisible();
      await expect(tab).toHaveURL(/\/(#\/)?$/);
    });
  }
});

test('TC-SILENT-12 an ended Auth0 session leaves a visitor @e2e', async ({
  page,
  context,
  topBar,
  landingPage,
}) => {
  await logIn(page);
  await context.clearCookies({ domain: env.auth0Domain });

  await page.goto('/');

  await expect(topBar.login()).toBeVisible();
  await expect(landingPage.heading).toBeVisible();
  await expect(landingPage.errorAlert).toHaveCount(0);
  expect(new URL(page.url()).origin).toBe(new URL(env.appBaseUrl).origin);
  expect(await hintCookies(context)).toHaveLength(0);
});

test('TC-SILENT-13 after logout a new tab is not signed in @e2e', async ({
  page,
  context,
  topBar,
}) => {
  await logIn(page);
  await topBar.logout().click();
  await expect(topBar.login()).toBeVisible();
  const requests = auth0Requests(context);
  const tab = await context.newPage();

  await tab.goto('/');

  await expect(new TopBar(tab).login()).toBeVisible();
  expect(requests).toHaveLength(0);
  expect(await hintCookies(context)).toHaveLength(0);
});

test('TC-SILENT-14 a silent login stores no token @e2e', async ({ page, context, topBar }) => {
  await logIn(page);
  const tokenResponse = context.waitForEvent(
    'response',
    (r) => r.url().endsWith('/oauth/token') && r.request().method() === 'POST',
  );

  await page.reload();
  await expect(topBar.logout()).toBeVisible();

  const tokens = (await (await tokenResponse).json()) as Login['tokens'];
  const values = [tokens.access_token, tokens.id_token, tokens.refresh_token];
  expect(values.every(Boolean), 'the silent login returned all three tokens').toBe(true);
  const storage = await browserStorage(page);
  expect(
    values.some((value) => storage.includes(value)),
    'a token is stored',
  ).toBe(false);
  expect(/eyJ[\w-]+\.[\w-]+\.[\w-]+/.test(storage), 'a JWT is stored').toBe(false);
  const hints = await hintCookies(context);
  expect(hints.length).toBeGreaterThan(0);
  expect(hints.map((c) => c.value).every((value) => value === 'true')).toBe(true);
});
