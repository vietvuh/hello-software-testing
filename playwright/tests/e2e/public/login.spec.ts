import { expect, test, validConfig } from '../../../src/fixtures/ui.fixture';
import { LOGIN_FAILED, type LoginPage } from '../../../src/ui/pages/login.page';
import type { Auth0Stub } from '../../../src/fixtures/auth0.stub';
import type { Page } from '@playwright/test';

// Cases: docs/test/FT-8/test-cases/

const auth0 = validConfig.idp.auth0;
const loginUrl = /\/#\/login$/;

/** Send the browser back with these parameters and the state of the request. */
const answerWith = (extra: Record<string, string>) => (params: URLSearchParams) => ({
  state: params.get('state') ?? '',
  ...extra,
});
const cancelled = answerWith({
  error: 'access_denied',
  error_description: 'User did not authorize the request',
});

// Both stubs are wanted by every test, so no test can reach a real backend or tenant.
test.beforeEach(async ({ configStub, helloStub, auth0Stub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: 'Welcome' } });
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
});

test('TC-LOGIN-01 the landing page leads to the login page with its Login button @e2e', async ({
  page,
  landingPage,
  topBar,
  loginPage,
  auth0Stub,
}) => {
  await landingPage.goto();
  await topBar.login().click();

  await expect(page).toHaveURL(loginUrl);
  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.loginButton).toBeVisible();
  await expect(loginPage.errorAlert).toHaveCount(0);
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
});

test('TC-LOGIN-02 Login sends an Authorization Code request with PKCE @e2e', async ({
  loginPage,
  auth0Stub,
}) => {
  await loginPage.goto();
  await loginPage.startLogin();
  await expect.poll(() => auth0Stub.authorizeRequests.length).toBe(1);

  const params = Object.fromEntries(auth0Stub.authorizeRequests[0]);
  expect(params).toMatchObject({
    response_type: 'code',
    client_id: auth0.clientId,
    audience: auth0.audience,
    redirect_uri: auth0.redirectUri,
    code_challenge_method: 'S256',
  });
  expect(params.scope.split(' ')).toEqual(
    expect.arrayContaining(['openid', 'profile', 'email', 'offline_access']),
  );
  for (const name of ['state', 'nonce', 'code_challenge']) expect(params[name], name).toBeTruthy();
  for (const name of ['client_secret', 'code_verifier', 'prompt']) {
    expect(params, name).not.toHaveProperty(name);
  }
});

test('TC-LOGIN-03 every login attempt uses new state, nonce and code challenge @e2e', async ({
  loginPage,
  auth0Stub,
  secondVisitor,
}) => {
  for (const visitor of [{ loginPage, auth0Stub }, secondVisitor]) {
    await visitor.loginPage.goto();
    await visitor.loginPage.startLogin();
    await expect.poll(() => visitor.auth0Stub.authorizeRequests.length).toBe(1);
  }

  const [first] = auth0Stub.authorizeRequests;
  const [second] = secondVisitor.auth0Stub.authorizeRequests;
  for (const name of ['state', 'nonce', 'code_challenge']) {
    expect(first.get(name), name).toBeTruthy();
    expect(second.get(name), name).not.toBe(first.get(name));
  }
});

test('TC-LOGIN-04 cancelling on Auth0 returns to the app signed out with a message @e2e', async ({
  page,
  loginPage,
  topBar,
  auth0Stub,
}) => {
  auth0Stub.onAuthorize(cancelled);
  await loginPage.goto();
  await loginPage.startLogin();

  await expect(loginPage.errorAlert).toHaveText(LOGIN_FAILED);
  await expect(page).toHaveURL(loginUrl);
  expect(new URL(page.url()).search).toBe('');
  await expect(topBar.login()).toBeVisible();
  await expect(topBar.logout()).toHaveCount(0);
  expect(auth0Stub.tokenRequests).toHaveLength(0);
});

test('TC-LOGIN-05 an Auth0 error shows a message without technical details @e2e', async ({
  page,
  loginPage,
  auth0Stub,
}) => {
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  auth0Stub.onAuthorize(
    answerWith({
      error: 'server_error',
      error_description: '<img src=x onerror=alert(1)> internal failure',
    }),
  );
  await loginPage.goto();
  await loginPage.startLogin();

  await expect(loginPage.errorAlert).toHaveText(LOGIN_FAILED);
  await expect(page.getByText(/server_error|internal failure/)).toHaveCount(0);
  await expect(loginPage.images).toHaveCount(0);
  await expect(loginPage.loginButton).toBeVisible();
  expect(dialogs).toEqual([]);
});

const forged = { code: 'forged-code', state: 'forged-state' };
// Each row arrives at the callback in its own way.
const forgedRows: {
  label: string;
  arrive: (page: Page, loginPage: LoginPage, auth0Stub: Auth0Stub) => Promise<void>;
}[] = [
  {
    label: 'no login was started',
    arrive: async (page) => {
      await page.goto(`/?${new URLSearchParams(forged).toString()}`);
    },
  },
  {
    label: 'the state differs from the started login',
    arrive: async (_page, loginPage, auth0Stub) => {
      auth0Stub.onAuthorize(() => forged);
      await loginPage.goto();
      await loginPage.startLogin();
    },
  },
];

test.describe('TC-LOGIN-06 a callback with a state the app did not create is rejected', () => {
  for (const { label, arrive } of forgedRows) {
    test(`TC-LOGIN-06 a forged callback is rejected: ${label} @e2e`, async ({
      page,
      loginPage,
      topBar,
      auth0Stub,
    }) => {
      await arrive(page, loginPage, auth0Stub);

      await expect(loginPage.errorAlert).toHaveText(LOGIN_FAILED);
      await expect(page).toHaveURL(loginUrl);
      expect(new URL(page.url()).search).toBe('');
      await expect(topBar.login()).toBeVisible();
      expect(auth0Stub.tokenRequests).toHaveLength(0);
    });
  }
});

test('TC-LOGIN-07 a failed code exchange leaves the user signed out @e2e', async ({
  page,
  loginPage,
  topBar,
  auth0Stub,
}) => {
  auth0Stub.onAuthorize(answerWith({ code: 'stub-code' }));
  auth0Stub.onToken(403, {
    error: 'invalid_grant',
    error_description: 'Invalid authorization code',
  });
  await loginPage.goto();
  await loginPage.startLogin();

  await expect(loginPage.errorAlert).toHaveText(LOGIN_FAILED);
  await expect(page.getByText(/invalid_grant|Invalid authorization code/)).toHaveCount(0);
  await expect(topBar.login()).toBeVisible();
  await expect(topBar.logout()).toHaveCount(0);
  expect(auth0Stub.tokenRequests).toHaveLength(1);
});

test('TC-LOGIN-08 login can be tried again after an error @e2e', async ({
  loginPage,
  auth0Stub,
}) => {
  auth0Stub.onAuthorize(cancelled);
  await loginPage.goto();
  await loginPage.startLogin();
  await expect(loginPage.errorAlert).toHaveText(LOGIN_FAILED);

  await loginPage.startLogin();

  await expect.poll(() => auth0Stub.authorizeRequests.length).toBe(2);
  const [first, second] = auth0Stub.authorizeRequests;
  expect(second.get('state')).not.toBe(first.get('state'));
});
