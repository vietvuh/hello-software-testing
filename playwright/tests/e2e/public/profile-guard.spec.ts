// The profile access guard with a stubbed tenant and backend. Cases: docs/test/FT-10/test-cases/
import type { CallbackParams } from '../../../src/fixtures/auth0.stub';
import {
  expect,
  greetingMessage,
  test,
  validConfig,
  welcomeMessage,
} from '../../../src/fixtures/ui.fixture';

const loginUrl = /\/#\/login$/;
const profileUrl = /\/#\/profile$/;

/** What Auth0 sends back: a code, or an error. */
const code = (params: URLSearchParams): CallbackParams => ({
  state: params.get('state') ?? '',
  code: 'stub-code',
});
const refusal =
  (error: string) =>
  (params: URLSearchParams): CallbackParams => ({ state: params.get('state') ?? '', error });

// Every stub is wanted, so no test can reach a real backend or tenant.
test.beforeEach(async ({ configStub, helloStub, greetingStub, auth0Stub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: welcomeMessage } });
  await greetingStub.set({ status: 200, body: { message: greetingMessage } });
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
});

test('TC-GUARD-01 a visitor is redirected from Profile to Login @e2e', async ({
  page,
  profilePage,
  loginPage,
  auth0Stub,
}) => {
  await profilePage.goto();

  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.loginButton).toBeVisible();
  await expect(page).toHaveURL(loginUrl);
  await expect(profilePage.heading).toHaveCount(0);
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
  expect(auth0Stub.silentRequests).toHaveLength(0);
});

test('TC-GUARD-02 Back after the redirect does not loop to Login @e2e', async ({
  page,
  landingPage,
  profilePage,
  loginPage,
}) => {
  await landingPage.goto();
  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await profilePage.goto();
  await expect(loginPage.heading).toBeVisible();

  await page.goBack();

  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await expect(page).not.toHaveURL(loginUrl);
});

test('TC-GUARD-03 a signed-in user opens Profile directly @e2e', async ({
  page,
  signedIn,
  profilePage,
  loginPage,
  topBar,
}) => {
  await signedIn();

  await profilePage.goto();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.profile()).toBeVisible();
  await expect(topBar.logout()).toBeVisible();
  await expect(loginPage.heading).toHaveCount(0);
});

test('TC-GUARD-04 loading is shown while the session is checked @e2e', async ({
  page,
  signedIn,
  auth0Stub,
  profilePage,
  loginPage,
  landingPage,
}) => {
  await signedIn();
  auth0Stub.holdSilent();

  await profilePage.goto();

  await expect.poll(() => auth0Stub.silentRequests.length).toBe(1);
  await expect(landingPage.loading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(profilePage.heading).toHaveCount(0);
  await expect(loginPage.heading).toHaveCount(0);

  await auth0Stub.releaseSilent();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
});

test('TC-GUARD-05 an ended Auth0 session leads to Login @e2e', async ({
  page,
  returningVisitor,
  auth0Stub,
  profilePage,
  loginPage,
}) => {
  await returningVisitor();
  auth0Stub.onSilentAuthorize(refusal('login_required'));
  auth0Stub.onAuthorize(refusal('login_required'));

  await profilePage.goto();

  await expect(loginPage.loginButton).toBeVisible();
  await expect(page).toHaveURL(loginUrl);
  await expect(loginPage.errorAlert).toHaveCount(0);
  expect(auth0Stub.authorizeRequests).toHaveLength(1);
  expect(auth0Stub.authorizeRequests[0]?.get('prompt')).toBe('none');
});

test('TC-GUARD-06 a blocked cookie still restores Profile @e2e', async ({
  page,
  returningVisitor,
  auth0Stub,
  profilePage,
  topBar,
}) => {
  await returningVisitor();
  auth0Stub.onSilentAuthorize(refusal('login_required'));
  auth0Stub.onAuthorize(code);
  auth0Stub.onTokenSuccess();

  await profilePage.goto();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.logout()).toBeVisible();
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
  expect(auth0Stub.authorizeRequests).toHaveLength(1);
  expect(auth0Stub.authorizeRequests[0]?.get('prompt')).toBe('none');
});

test.describe('TC-GUARD-07 other silent errors lead to Login', () => {
  for (const error of ['consent_required', 'interaction_required']) {
    test(`TC-GUARD-07 other silent errors lead to Login: ${error} @e2e`, async ({
      page,
      returningVisitor,
      auth0Stub,
      profilePage,
      loginPage,
    }) => {
      await returningVisitor();
      auth0Stub.onSilentAuthorize(refusal(error));

      await profilePage.goto();

      await expect(loginPage.loginButton).toBeVisible();
      await expect(page).toHaveURL(loginUrl);
      await expect(loginPage.errorAlert).toHaveCount(0);
      expect(auth0Stub.authorizeRequests).toHaveLength(0);
    });
  }
});

test('TC-GUARD-08 login after the redirect returns to Profile @e2e', async ({
  page,
  auth0Stub,
  profilePage,
  loginPage,
  topBar,
  greetingStub,
}) => {
  auth0Stub.onAuthorize(code);
  auth0Stub.onTokenSuccess();
  await profilePage.goto();

  await loginPage.startLogin();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.logout()).toBeVisible();
  expect(greetingStub.requestCount).toBe(0);
});

test('TC-GUARD-09 a cancelled login, then a retry, still returns to Profile @e2e', async ({
  page,
  auth0Stub,
  profilePage,
  loginPage,
  topBar,
}) => {
  let attempts = 0;
  auth0Stub.onAuthorize((params) =>
    ++attempts === 1 ? refusal('access_denied')(params) : code(params),
  );
  auth0Stub.onTokenSuccess();
  await profilePage.goto();
  await loginPage.startLogin();
  await expect(loginPage.errorAlert).toBeVisible();

  await loginPage.startLogin();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.logout()).toBeVisible();
});

test('TC-GUARD-10 login from the landing page, then open Profile @e2e', async ({
  page,
  auth0Stub,
  landingPage,
  loginPage,
  profilePage,
  topBar,
}) => {
  auth0Stub.onAuthorize(code);
  auth0Stub.onTokenSuccess();
  await landingPage.goto();
  await topBar.login().click();

  await loginPage.startLogin();

  await expect(landingPage.heading).toHaveText(greetingMessage);
  await expect(page).not.toHaveURL(/#\/(login|profile)/);

  await topBar.profile().click();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
});
