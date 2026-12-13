import { expect, test, validConfig } from '../../../src/fixtures/ui.fixture';
import type { Auth0Stub, CallbackParams } from '../../../src/fixtures/auth0.stub';

// Silent login with a stubbed tenant. Cases: docs/test/FT-13/test-cases/

/** The two pages that try to restore a session. */
const pages = [
  { path: '/', hash: '' },
  { path: '/#/login', hash: 'login' },
];
const landing = /\/(#\/)?$/;

/** An Auth0 answer with the state of the request. */
const answerWith = (extra: CallbackParams) => (params: URLSearchParams) => ({
  state: params.get('state') ?? '',
  ...extra,
});
const session = answerWith({ code: 'stub-code' });
const refused = (error: string) => answerWith({ error, error_description: error });

const prompts = (requests: Auth0Stub['silentRequests']) => requests.map((p) => p.get('prompt'));
const route = (url: string) => new URL(url).hash.replace(/^#\//, '');

// Both stubs are wanted by every test, so no test can reach a real backend or tenant.
test.beforeEach(async ({ configStub, helloStub, greetingStub, auth0Stub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: 'Welcome' } });
  // A signed-in landing page asks for the greeting (FT-12).
  await greetingStub.set({ status: 200, body: { message: 'Hello Test Student' } });
  auth0Stub.onTokenSuccess();
});

test.describe('TC-SILENT-01 without the hint cookie Auth0 is not contacted', () => {
  for (const { path } of pages) {
    test(`TC-SILENT-01 no hint cookie, no request to Auth0 on ${path} @e2e`, async ({
      page,
      topBar,
      auth0Stub,
    }) => {
      await page.goto(path);

      await expect(topBar.login()).toBeVisible();
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      expect(auth0Stub.silentRequests).toHaveLength(0);
      expect(auth0Stub.authorizeRequests).toHaveLength(0);
    });
  }
});

test('TC-SILENT-02 the landing page restores the session @e2e', async ({
  page,
  topBar,
  auth0Stub,
  returningVisitor,
}) => {
  await returningVisitor();
  auth0Stub.onSilentAuthorize(session);

  await page.goto('/');

  await expect(topBar.logout()).toBeVisible();
  await expect(topBar.login()).toHaveCount(0);
  expect(new URL(page.url()).search).toBe('');
  expect(auth0Stub.silentRequests).toHaveLength(1);
  const params = Object.fromEntries(auth0Stub.silentRequests[0]);
  expect(params).toMatchObject({
    prompt: 'none',
    response_mode: 'web_message',
    response_type: 'code',
    code_challenge_method: 'S256',
  });
  expect(params.code_challenge).toBeTruthy();
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
});

test('TC-SILENT-03 the login page restores the session and goes to / @e2e', async ({
  page,
  topBar,
  loginPage,
  auth0Stub,
  returningVisitor,
}) => {
  await returningVisitor();
  auth0Stub.onSilentAuthorize(session);

  await loginPage.goto();

  await expect(topBar.logout()).toBeVisible();
  await expect(page).toHaveURL(landing);
});

test.describe('TC-SILENT-04 an ended Auth0 session leaves a visitor without an error', () => {
  for (const { path, hash } of pages) {
    test(`TC-SILENT-04 session ended on ${path}: visitor view, no message @e2e`, async ({
      page,
      context,
      topBar,
      auth0Stub,
      returningVisitor,
    }) => {
      await returningVisitor();
      auth0Stub.onSilentAuthorize(refused('login_required'));
      auth0Stub.onAuthorize(refused('login_required'));

      await page.goto(path);

      await expect(topBar.login()).toBeVisible();
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
      expect(route(page.url())).toBe(hash);
      expect(new URL(page.url()).search).toBe('');
      expect(await context.cookies()).toEqual([]);
      expect(prompts(auth0Stub.authorizeRequests)).toEqual(['none']);
    });
  }
});

test.describe('TC-SILENT-05 consent or interaction needed leaves a visitor', () => {
  for (const error of ['consent_required', 'interaction_required']) {
    test(`TC-SILENT-05 ${error}: visitor view, no redirect @e2e`, async ({
      page,
      context,
      topBar,
      auth0Stub,
      returningVisitor,
    }) => {
      await returningVisitor();
      auth0Stub.onSilentAuthorize(refused(error));

      await page.goto('/');

      await expect(topBar.login()).toBeVisible();
      await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
      expect(auth0Stub.authorizeRequests).toHaveLength(0);
      expect(await context.cookies()).toHaveLength(1);
    });
  }
});

test.describe('TC-SILENT-06 a loading state is shown while the attempt runs', () => {
  for (const { path } of pages) {
    test(`TC-SILENT-06 loading state during the attempt on ${path} @e2e`, async ({
      page,
      topBar,
      loginPage,
      auth0Stub,
      returningVisitor,
    }) => {
      await returningVisitor();
      auth0Stub.onSilentAuthorize(session);
      auth0Stub.holdSilent();

      await page.goto(path);

      await expect.poll(() => auth0Stub.silentRequests.length).toBe(1);
      await expect(page.getByRole('main').getByRole('status')).toBeVisible();
      await expect(topBar.login()).toHaveCount(0);
      await expect(topBar.logout()).toHaveCount(0);
      await expect(loginPage.loginButton).toHaveCount(0);

      await auth0Stub.releaseSilent();

      await expect(topBar.logout()).toBeVisible();
      await expect(page).toHaveURL(landing);
    });
  }
});

test('TC-SILENT-07 no answer from Auth0: visitor after 10 seconds @e2e', async ({
  page,
  context,
  topBar,
  landingPage,
  auth0Stub,
  returningVisitor,
}) => {
  await returningVisitor();
  auth0Stub.holdSilent();

  await page.goto('/');
  await expect.poll(() => auth0Stub.silentRequests.length).toBe(1);
  const asked = Date.now();

  await expect(topBar.login()).toBeVisible({ timeout: 15_000 });
  expect(Date.now() - asked, 'gave up too early').toBeGreaterThan(8_000);
  await expect(landingPage.heading).toBeVisible();
  await expect(landingPage.errorAlert).toHaveCount(0);
  expect(auth0Stub.authorizeRequests).toHaveLength(0);
  expect(await context.cookies()).toHaveLength(1);
});

test.describe('TC-SILENT-08 a full-page check restores the session', () => {
  for (const { path } of pages) {
    test(`TC-SILENT-08 blocked cookie on ${path}: full-page prompt=none signs in @e2e`, async ({
      page,
      topBar,
      auth0Stub,
      returningVisitor,
    }) => {
      await returningVisitor();
      auth0Stub.onSilentAuthorize(refused('login_required'));
      auth0Stub.onAuthorize(session);

      await page.goto(path);

      await expect(topBar.logout()).toBeVisible();
      await expect(page).toHaveURL(landing);
      await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
      expect(new URL(page.url()).search).toBe('');
      expect(prompts(auth0Stub.authorizeRequests)).toEqual(['none']);
    });
  }
});

test('TC-SILENT-09 no new attempt after Auth0 said there is no session @e2e', async ({
  page,
  topBar,
  auth0Stub,
  returningVisitor,
}) => {
  await returningVisitor();
  auth0Stub.onSilentAuthorize(refused('login_required'));
  auth0Stub.onAuthorize(refused('login_required'));
  await page.goto('/');
  await expect(topBar.login()).toBeVisible();

  await page.reload();

  await expect(topBar.login()).toBeVisible();
  expect(auth0Stub.silentRequests).toHaveLength(1);
  expect(auth0Stub.authorizeRequests).toHaveLength(1);
});
