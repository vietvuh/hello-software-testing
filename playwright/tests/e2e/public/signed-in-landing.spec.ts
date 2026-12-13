import { STUB_ACCESS_TOKEN } from '../../../src/fixtures/auth0.stub';
import {
  expect,
  greetingMessage,
  test,
  validConfig,
  welcomeMessage,
  type RouteStub,
} from '../../../src/fixtures/ui.fixture';

// The signed-in landing page with a stubbed tenant and backend. Cases: docs/test/FT-12/test-cases/

const UNAVAILABLE = 'Your greeting is not available right now. Please try again later.';

// Every stub is wanted, so no test can reach a real backend or tenant.
test.beforeEach(async ({ configStub, helloStub, greetingStub, auth0Stub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: welcomeMessage } });
  await greetingStub.set({ status: 200, body: { message: greetingMessage } });
  expect(auth0Stub.silentRequests).toHaveLength(0);
});

test('TC-LAND-08 a signed-in user sees the greeting of /greeting @e2e', async ({
  landingPage,
  signedIn,
  greetingStub,
  helloStub,
}) => {
  await signedIn();

  await landingPage.goto();

  await expect(landingPage.heading).toHaveText(greetingMessage);
  expect(greetingStub.requests.map((request) => request.headers.authorization)).toEqual([
    `Bearer ${STUB_ACCESS_TOKEN}`,
  ]);
  expect(helloStub.requestCount).toBe(0);
});

test('TC-LAND-09 the signed-in top bar has Profile and Logout @e2e', async ({
  landingPage,
  topBar,
  signedIn,
}) => {
  await signedIn();

  await landingPage.goto();

  await expect(topBar.profile()).toBeVisible();
  await expect(topBar.logout()).toBeVisible();
  await expect(topBar.login()).toHaveCount(0);
});

test('TC-LAND-10 Profile goes to /#/profile without reloading @e2e', async ({
  page,
  landingPage,
  topBar,
  signedIn,
  configStub,
}) => {
  await signedIn();
  await landingPage.goto();
  await expect(landingPage.heading).toHaveText(greetingMessage);

  await topBar.profile().click();

  await expect(page).toHaveURL(/\/#\/profile$/);
  await expect(topBar.logout()).toBeVisible();
  expect(configStub.requestCount).toBe(1);
});

test('TC-LAND-11 a loading state is shown while the greeting is fetched @e2e', async ({
  landingPage,
  signedIn,
  greetingStub,
}) => {
  await signedIn();
  greetingStub.hold();

  await landingPage.goto();

  await expect.poll(() => greetingStub.requestCount).toBe(1);
  await expect(landingPage.loading).toBeVisible();
  await expect(landingPage.heading).toHaveCount(0);
  await expect(landingPage.errorAlert).toHaveCount(0);

  await greetingStub.release();

  await expect(landingPage.heading).toHaveText(greetingMessage);
});

const rejections = [
  { code: 'ERR_ILLEGAL_TOKEN', text: 'Token is illegal' },
  { code: 'ERR_TOKEN_REQUIRED', text: 'Token is missing' },
];

test.describe('TC-LAND-12 a rejected token signs the user out', () => {
  for (const { code, text } of rejections) {
    test(`TC-LAND-12 401 ${code}: visitor view and no error @e2e`, async ({
      page,
      context,
      landingPage,
      topBar,
      signedIn,
      greetingStub,
      auth0Stub,
    }) => {
      await signedIn();
      await greetingStub.set({ status: 401, body: { 'error-code': code, 'error-message': text } });

      await landingPage.goto();

      await expect(landingPage.heading).toHaveText(welcomeMessage);
      await expect(topBar.login()).toBeVisible();
      await expect(topBar.logout()).toHaveCount(0);
      await expect(topBar.profile()).toHaveCount(0);
      await expect(landingPage.errorAlert).toHaveCount(0);
      await expect(page.getByText(text)).toHaveCount(0);
      expect(auth0Stub.authorizeRequests).toHaveLength(0);
      expect(await context.cookies()).toEqual([]);

      await page.reload();

      await expect(topBar.login()).toBeVisible();
      expect(auth0Stub.silentRequests).toHaveLength(1);
      expect(greetingStub.requestCount).toBe(1);
    });
  }
});

// Each row arranges the failure in its own way.
const failures: { label: string; arrange: (stub: RouteStub) => Promise<void> }[] = [
  { label: 'a 500', arrange: (stub) => stub.set({ status: 500, body: {} }) },
  { label: 'a connection failure', arrange: (stub) => stub.abort() },
  { label: 'a body with no message', arrange: (stub) => stub.set({ status: 200, body: {} }) },
  {
    label: 'a body that is not JSON',
    arrange: (stub) => stub.set({ status: 200, body: '<html></html>' }),
  },
];

test.describe('TC-LAND-13 a failed greeting keeps the user signed in', () => {
  for (const { label, arrange } of failures) {
    test(`TC-LAND-13 ${label}: an alert, still signed in @e2e`, async ({
      landingPage,
      topBar,
      signedIn,
      greetingStub,
    }) => {
      await signedIn();
      await arrange(greetingStub);

      await landingPage.goto();

      // Network errors and 5xx are retried twice before the alert shows.
      await expect(landingPage.errorAlert).toHaveText(UNAVAILABLE, { timeout: 15_000 });
      await expect(topBar.logout()).toBeVisible();
      await expect(topBar.profile()).toBeVisible();
      await expect(landingPage.heading).toHaveCount(0);
    });
  }
});

test('TC-LAND-14 markup in the greeting is shown as text @e2e', async ({
  page,
  landingPage,
  signedIn,
  greetingStub,
}) => {
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  const message = 'Hello <img src=x onerror=alert(1)>';
  await signedIn();
  await greetingStub.set({ status: 200, body: { message } });

  await landingPage.goto();

  await expect(landingPage.heading).toHaveText(message);
  await expect(landingPage.images).toHaveCount(0);
  expect(dialogs).toEqual([]);
});

test('TC-LAND-15 a visitor gets no greeting and no private call @e2e', async ({
  landingPage,
  topBar,
  greetingStub,
}) => {
  await landingPage.goto();

  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await expect(topBar.login()).toBeVisible();
  await expect(topBar.logout()).toHaveCount(0);
  await expect(topBar.profile()).toHaveCount(0);
  expect(greetingStub.requestCount).toBe(0);
});
