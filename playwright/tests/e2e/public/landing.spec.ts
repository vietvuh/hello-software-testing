import {
  expect,
  test,
  validConfig,
  welcomeMessage,
  type RouteStub,
} from '../../../src/fixtures/ui.fixture';
import { WELCOME_ERROR } from '../../../src/ui/pages/landing.page';

// Cases: docs/test/FT-4/test-cases/

const ok = { status: 200, body: { message: welcomeMessage } };
const notFound = {
  status: 404,
  body: { 'error-code': 'ERR_NOT_FOUND', 'error-message': 'Page not Found' },
};

test.beforeEach(async ({ configStub }) => {
  await configStub.set({ status: 200, body: validConfig });
});

test('TC-LAND-01 a visitor sees the top bar and the welcome message @e2e', async ({
  helloStub,
  landingPage,
  topBar,
}) => {
  await helloStub.set(ok);

  await landingPage.goto();

  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await expect(topBar.login()).toBeVisible();
  await expect(landingPage.errorAlert).toHaveCount(0);
  await expect(landingPage.loading).toHaveCount(0);
});

test('TC-LAND-02 a loading indicator is shown while the message is loading @e2e', async ({
  helloStub,
  landingPage,
  topBar,
}) => {
  helloStub.hold();
  await landingPage.goto();
  // The lazy page shows the same indicator, so wait for the call of the page itself.
  await expect.poll(() => helloStub.requestCount).toBe(1);

  await expect(landingPage.loading).toBeVisible();
  await expect(topBar.login()).toBeVisible();
  await expect(landingPage.heading).toHaveCount(0);
  await expect(landingPage.errorAlert).toHaveCount(0);

  await helloStub.release();

  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await expect(landingPage.loading).toHaveCount(0);
});

type Arrange = (stub: RouteStub) => Promise<void>;
const answer =
  (status: number, body: unknown): Arrange =>
  (stub) =>
    stub.set({ status, body });

const failureRows: { id: string; label: string; arrange: Arrange }[] = [
  { id: 'TC-LAND-03', label: '404', arrange: answer(notFound.status, notFound.body) },
  {
    id: 'TC-LAND-03',
    label: '500 with HTML',
    arrange: answer(500, '<h1>Internal Server Error</h1>'),
  },
  { id: 'TC-LAND-03', label: 'connection aborted', arrange: (stub) => stub.abort() },
  { id: 'TC-LAND-04', label: 'body not JSON', arrange: answer(200, 'not json') },
  { id: 'TC-LAND-04', label: 'no message', arrange: answer(200, {}) },
  { id: 'TC-LAND-04', label: 'message is a number', arrange: answer(200, { message: 1 }) },
  { id: 'TC-LAND-04', label: 'empty message', arrange: answer(200, { message: '' }) },
];

for (const { id, label, arrange } of failureRows) {
  test(`${id} a failed welcome call shows a friendly message: ${label} @e2e`, async ({
    helloStub,
    landingPage,
    topBar,
  }) => {
    await arrange(helloStub);

    await landingPage.goto();

    // Most failures are retried twice before the alert appears.
    await expect(landingPage.errorAlert).toBeVisible({ timeout: 10_000 });
    // The whole main area is the sentence: no status, error code or response text.
    await expect(landingPage.main).toHaveText(WELCOME_ERROR);
    await expect(landingPage.heading).toHaveCount(0);
    await expect(landingPage.loading).toHaveCount(0);
    await expect(topBar.root).toBeVisible();
    await expect(topBar.login()).toBeVisible();
  });
}

test('TC-LAND-05 reloading after a failure shows the message @e2e', async ({
  page,
  helloStub,
  landingPage,
}) => {
  await helloStub.set(notFound);
  await landingPage.goto();
  await expect(landingPage.errorAlert).toBeVisible();

  await helloStub.set(ok);
  await page.reload();

  await expect(landingPage.heading).toHaveText(welcomeMessage);
  await expect(landingPage.errorAlert).toHaveCount(0);
});

test('TC-LAND-06 the page calls the configured backend without credentials @e2e', async ({
  configStub,
  helloStub,
  landingPage,
}) => {
  await configStub.set({ status: 200, body: { ...validConfig, backendUrl: 'http://a.test:8000' } });
  await helloStub.set(ok);

  await landingPage.goto();
  await expect(landingPage.heading).toHaveText(welcomeMessage);

  expect(helloStub.requests.map(({ method, url }) => `${method} ${url}`)).toEqual([
    'GET http://a.test:8000/backend/v0/hello',
  ]);
  expect(helloStub.requests[0]?.headers['authorization']).toBeUndefined();
});

test('TC-LAND-07 markup in the message is shown as text @e2e', async ({
  page,
  helloStub,
  landingPage,
}) => {
  const message = 'Welcome to <img src=x onerror=alert(1)>';
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  await helloStub.set({ status: 200, body: { message } });

  await landingPage.goto();

  await expect(landingPage.heading).toHaveText(message);
  await expect(landingPage.images).toHaveCount(0);
  expect(dialogs).toEqual([]);
});
