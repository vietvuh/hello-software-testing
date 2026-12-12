import { expect, test, validConfig, type FrontendConfig } from '../../../src/fixtures/ui.fixture';
import { expectConfigError } from '../../../src/ui/assertions/config-error';

/** A copy of the valid config, changed in one way. */
function invalidConfig(change: (config: FrontendConfig) => void): FrontendConfig {
  const config = structuredClone(validConfig);
  change(config);
  return config;
}

test.describe('TC-CONFIG-05 config.json cannot be loaded', () => {
  for (const status of [404, 500]) {
    test(`TC-CONFIG-05 config.json cannot be loaded: status ${String(status)} @e2e`, async ({
      page,
      configStub,
      configErrorPage,
      topBar,
    }) => {
      await configStub.set({ status, body: 'error' });

      await page.goto('/');

      await expectConfigError(configErrorPage, topBar);
    });
  }

  test('TC-CONFIG-05 config.json cannot be loaded: connection aborted @e2e', async ({
    page,
    configStub,
    configErrorPage,
    topBar,
  }) => {
    await configStub.abort();

    await page.goto('/');

    await expectConfigError(configErrorPage, topBar);
  });
});

const notJsonRows = [
  { label: 'empty body', body: '' },
  { label: 'truncated JSON', body: '{"backendUrl": "http://localhost:8000",' },
  { label: 'HTML page', body: '<!doctype html><html></html>' },
];

test.describe('TC-CONFIG-06 config.json is not valid JSON', () => {
  for (const { label, body } of notJsonRows) {
    test(`TC-CONFIG-06 config.json is not valid JSON: ${label} @e2e`, async ({
      page,
      configStub,
      configErrorPage,
      topBar,
    }) => {
      await configStub.set({ status: 200, body });

      await page.goto('/');

      await expectConfigError(configErrorPage, topBar);
    });
  }
});

const invalidRows = [
  {
    label: 'no backendUrl',
    body: invalidConfig((c) => {
      Reflect.deleteProperty(c, 'backendUrl');
    }),
  },
  {
    label: 'empty backendUrl',
    body: invalidConfig((c) => {
      c.backendUrl = '';
    }),
  },
  {
    label: 'backendUrl not a URL',
    body: invalidConfig((c) => {
      c.backendUrl = 'not-a-url';
    }),
  },
  {
    label: 'no idp.auth0.clientId',
    body: invalidConfig((c) => {
      Reflect.deleteProperty(c.idp.auth0, 'clientId');
    }),
  },
];

test.describe('TC-CONFIG-07 config.json has a missing or invalid setting', () => {
  for (const { label, body } of invalidRows) {
    test(`TC-CONFIG-07 config.json has a missing or invalid setting: ${label} @e2e`, async ({
      page,
      configStub,
      configErrorPage,
      topBar,
    }) => {
      await configStub.set({ status: 200, body });

      await page.goto('/');

      await expectConfigError(configErrorPage, topBar);
    });
  }
});

test.describe('TC-CONFIG-08 bad config shows the error screen on every route', () => {
  for (const route of ['/#/login', '/#/profile', '/#/nope']) {
    test(`TC-CONFIG-08 bad config shows the error screen on every route: ${route} @e2e`, async ({
      page,
      configStub,
      configErrorPage,
      topBar,
    }) => {
      await configStub.set({ status: 404, body: 'not found' });

      await page.goto(route);

      await expectConfigError(configErrorPage, topBar);
      await expect(configErrorPage.appHeading('Not found')).toHaveCount(0);
    });
  }
});
