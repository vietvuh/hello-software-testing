// Login and logout on the real tenant, through the app. Cases: docs/test/FT-8/test-cases/
// Token values are never put into an assertion: a failure would print them.
import { codeChallenge } from '../../../src/auth/pkce';
import { browserStorage } from '../../../src/ui/flows/browser-storage';
import { logIn } from '../../../src/ui/flows/log-in';
import { env } from '../../../src/config/env';
import { expect, test } from '../../../src/fixtures/ui.fixture';

// Start signed out, whatever the setup project saved. Traces and pictures would record the
// password and the tokens. One at a time, to spare the Auth0 rate limit.
test.use({
  storageState: { cookies: [], origins: [] },
  trace: 'off',
  video: 'off',
  screenshot: 'off',
});
test.describe.configure({ mode: 'default' });

const jwt = /eyJ[\w-]+\.[\w-]+\.[\w-]+/;
const tokenKey = /access_token|id_token|refresh_token/;

function claims(token: string): { aud?: string | string[] } {
  const payload = token.split('.')[1] ?? '';
  return JSON.parse(Buffer.from(payload, 'base64url').toString()) as { aud?: string | string[] };
}

test('TC-LOGIN-09 a test user signs in from the landing page @e2e', async ({
  page,
  topBar,
  landingPage,
}) => {
  await logIn(page);

  const url = new URL(page.url());
  expect(url.origin + url.pathname).toBe(env.redirectUri);
  expect(url.searchParams.has('code') || url.searchParams.has('state')).toBe(false);
  await expect(topBar.logout()).toBeVisible();
  await expect(topBar.login()).toHaveCount(0);
  await expect(landingPage.heading).toBeVisible();
  await expect(landingPage.errorAlert).toHaveCount(0);
});

test('TC-LOGIN-10 the code is exchanged with PKCE and no secret, for an API token @e2e', async ({
  page,
}) => {
  const { authorize, token, tokens } = await logIn(page);

  const asked = new URL(authorize.url()).searchParams;
  const sent = new URLSearchParams(token.postData() ?? '');
  expect(sent.get('grant_type')).toBe('authorization_code');
  expect(sent.get('client_id')).toBe(asked.get('client_id'));
  expect(sent.has('client_secret')).toBe(false);
  expect(codeChallenge(sent.get('code_verifier') ?? '') === asked.get('code_challenge')).toBe(true);
  expect(Boolean(tokens.id_token), 'an ID token was returned').toBe(true);
  expect(Boolean(tokens.refresh_token), 'a refresh token was returned').toBe(true);
  const isJwt = tokens.access_token.split('.').length === 3;
  expect(isJwt, 'the access token is a JWT').toBe(true);
  expect([claims(tokens.access_token).aud].flat()).toContain(asked.get('audience'));
});

test('TC-LOGIN-11 no token is stored in the browser @e2e', async ({ page }) => {
  const { tokens } = await logIn(page);

  const storage = await browserStorage(page);

  for (const name of ['access_token', 'id_token', 'refresh_token'] as const) {
    expect(Boolean(tokens[name]), `${name} was issued`).toBe(true);
    expect(storage.includes(tokens[name]), `${name} is stored`).toBe(false);
  }
  expect(jwt.test(storage), 'a JWT is stored').toBe(false);
  expect(tokenKey.test(storage), 'a token key is stored').toBe(false);
});

test('TC-LOGOUT-01 logout returns to the visitor landing page @e2e', async ({
  page,
  topBar,
  landingPage,
}) => {
  await logIn(page);
  // /v2/logout is what the SDK calls; /oidc/logout is what FT-8 names (OQ-25).
  const logoutRequest = page.waitForRequest((r) => {
    const url = new URL(r.url());
    return url.host === env.auth0Domain && ['/v2/logout', '/oidc/logout'].includes(url.pathname);
  });

  await topBar.logout().click();

  const params = new URL((await logoutRequest).url()).searchParams;
  expect(params.get('returnTo') ?? params.get('post_logout_redirect_uri')).toBe(env.redirectUri);
  await expect(topBar.login()).toBeVisible();
  await expect(topBar.logout()).toHaveCount(0);
  await expect(landingPage.heading).toBeVisible();
  await expect(page).toHaveURL(env.redirectUri);
  const storage = await browserStorage(page);
  expect(jwt.test(storage) || tokenKey.test(storage), 'a token is stored').toBe(false);
});

test('TC-LOGOUT-02 after logout Auth0 asks for the credentials again @e2e', async ({
  page,
  topBar,
  loginPage,
}) => {
  await logIn(page);
  await topBar.logout().click();

  await topBar.login().click();
  await loginPage.startLogin();

  // Auth0 owns the page, so its field id is used, as in Auth0LoginPage.
  await expect(page.locator('#username')).toBeVisible();
  await expect(topBar.logout()).toHaveCount(0);
});
