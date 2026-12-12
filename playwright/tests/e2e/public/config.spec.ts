import { expect, test, validConfig, welcomeMessage } from '../../../src/fixtures/ui.fixture';

// The landing page heading is the message of /hello: stubbed, so no backend is needed.
test.beforeEach(async ({ helloStub }) => {
  await helloStub.set({ status: 200, body: { message: welcomeMessage } });
});

test('TC-CONFIG-01 the app requests config.json once and starts @e2e', async ({
  page,
  configStub,
  appShellPage,
  topBar,
  configErrorPage,
}) => {
  await configStub.set({ status: 200, body: validConfig });
  const methods: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/config.json') methods.push(request.method());
  });

  await page.goto('/');

  await expect(appShellPage.heading(welcomeMessage)).toBeVisible();
  await expect(topBar.login()).toBeVisible();
  await expect(configErrorPage.heading).toHaveCount(0);
  expect(methods).toEqual(['GET']);
});

test('TC-CONFIG-02 no page is rendered before config.json arrives @e2e', async ({
  page,
  configStub,
  appShellPage,
  topBar,
  configErrorPage,
}) => {
  configStub.hold();
  await page.goto('/');
  await expect.poll(() => configStub.requestCount).toBe(1);
  await appShellPage.waitForRender();

  await expect(appShellPage.heading(welcomeMessage)).toHaveCount(0);
  await expect(topBar.login()).toHaveCount(0);
  await expect(configErrorPage.heading).toHaveCount(0);

  await configStub.release();

  await expect(appShellPage.heading(welcomeMessage)).toBeVisible();
  await expect(topBar.login()).toBeVisible();
});

// Each step is a stub answer and the screen it must lead to.
const app = { answer: { status: 200, body: validConfig }, screen: 'app' } as const;
const missing = { answer: { status: 404, body: 'not found' }, screen: 'error' } as const;

test.describe('TC-CONFIG-03 a changed config.json is picked up on reload', () => {
  const rows = [
    { label: 'valid then 404', first: app, second: missing },
    { label: '404 then valid', first: missing, second: app },
  ];

  for (const { label, first, second } of rows) {
    test(`TC-CONFIG-03 a changed config.json is picked up on reload: ${label} @e2e`, async ({
      page,
      configStub,
      appShellPage,
      configErrorPage,
    }) => {
      const screens = { app: appShellPage.heading(welcomeMessage), error: configErrorPage.heading };
      await configStub.set(first.answer);
      await page.goto('/');
      await expect(screens[first.screen]).toBeVisible();

      await configStub.set(second.answer);
      await page.reload();

      await expect(screens[second.screen]).toBeVisible();
      expect(configStub.requestCount).toBe(2);
    });
  }
});

// No stub below: these two cases check the config.json the frontend really serves.
// Its values are never printed, so a failure does not leak them into a report.

test('TC-CONFIG-04 the served config.json is valid and starts the app @e2e', async ({
  page,
  appShellPage,
}) => {
  const served = page.waitForResponse((res) => new URL(res.url()).pathname === '/config.json');
  await page.goto('/');
  const response = await served;

  expect(response.status()).toBe(200);
  const config = (await response.json()) as {
    backendUrl?: unknown;
    idp?: { auth0?: Record<string, unknown> };
  };
  const { backendUrl } = config;
  expect(
    typeof backendUrl === 'string' && /^https?:\/\/.+/.test(backendUrl),
    'backendUrl is an http or https URL',
  ).toBe(true);
  for (const key of ['domain', 'clientId', 'audience', 'redirectUri', 'scope']) {
    const value = config.idp?.auth0?.[key];
    expect(typeof value === 'string' && value !== '', `idp.auth0.${key} is not empty`).toBe(true);
  }
  await expect(appShellPage.heading(welcomeMessage)).toBeVisible();
});

test('TC-CONFIG-10 a new backendUrl is used after a reload @e2e', async ({
  page,
  configStub,
  helloStub,
  appShellPage,
}) => {
  await configStub.set({ status: 200, body: { ...validConfig, backendUrl: 'http://a.test:8000' } });
  await helloStub.set({ status: 200, body: { message: 'from A' } });
  await page.goto('/');
  await expect(appShellPage.heading('from A')).toBeVisible();

  await configStub.set({ status: 200, body: { ...validConfig, backendUrl: 'http://b.test:8000' } });
  await helloStub.set({ status: 200, body: { message: 'from B' } });
  await page.reload();

  await expect(appShellPage.heading('from B')).toBeVisible();
  expect(helloStub.requests.map((request) => request.url)).toEqual([
    'http://a.test:8000/backend/v0/hello',
    'http://b.test:8000/backend/v0/hello',
  ]);
});

/** Every key name in a JSON value, at any depth, arrays included. */
function keyNames(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return [];
  const own = Array.isArray(value) ? [] : Object.keys(value);
  return [...own, ...Object.values(value).flatMap(keyNames)];
}

test('TC-CONFIG-09 the served config.json holds no secrets @e2e', async ({ request }) => {
  const response = await request.get('/config.json');

  expect(response.status()).toBe(200);
  const keys = keyNames(await response.json());
  expect(keys).toContain('backendUrl');
  expect(keys.filter((key) => /secret|password|token|privatekey/i.test(key))).toEqual([]);
});
