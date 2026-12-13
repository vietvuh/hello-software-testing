import { expect, test, validConfig, welcomeMessage } from '../../../src/fixtures/ui.fixture';

test.beforeEach(async ({ configStub, helloStub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: welcomeMessage } });
});

test.describe('TC-SHELL-01 each known route shows its page inside the app layout', () => {
  const rows = [
    { route: '/', heading: welcomeMessage },
    { route: '/#/login', heading: 'Login' },
    // A visitor is sent on to the login page (FT-10).
    { route: '/#/profile', heading: 'Login' },
  ];

  for (const { route, heading } of rows) {
    test(`TC-SHELL-01 each known route shows its page inside the app layout: ${route} @e2e`, async ({
      page,
      appShellPage,
      topBar,
    }) => {
      await page.goto(route);

      await expect(appShellPage.heading(heading)).toBeVisible();
      await expect(topBar.root).toBeVisible();
      await expect(appShellPage.heading('Not found')).toHaveCount(0);
    });
  }
});

test.describe('TC-SHELL-02 an unknown route shows the Not found page', () => {
  for (const route of ['/#/nope', '/#/login/extra']) {
    test(`TC-SHELL-02 an unknown route shows the Not found page: ${route} @e2e`, async ({
      page,
      appShellPage,
      topBar,
    }) => {
      await page.goto(route);

      await expect(appShellPage.heading('Not found')).toBeVisible();
      await expect(topBar.root).toBeVisible();
    });
  }
});

test.describe('TC-SHELL-03 the top bar with Login is on every page', () => {
  for (const route of ['/', '/#/login', '/#/profile', '/#/nope']) {
    test(`TC-SHELL-03 the top bar with Login is on every page: ${route} @e2e`, async ({
      page,
      topBar,
    }) => {
      await page.goto(route);

      await expect(topBar.login()).toBeVisible();
      await expect(topBar.login()).toHaveAttribute('href', /#\/login$/);
      expect(await topBar.titleText()).not.toBe('');
    });
  }
});

test('TC-SHELL-04 Login in the top bar opens the login page without reloading the app @e2e', async ({
  page,
  configStub,
  appShellPage,
  topBar,
}) => {
  await page.goto('/');

  await topBar.login().click();

  await expect(page).toHaveURL(/\/#\/login$/);
  await expect(appShellPage.heading('Login')).toBeVisible();
  expect(configStub.requestCount).toBe(1);
});

test('TC-SHELL-05 back, forward and reload keep the right page @e2e', async ({
  page,
  appShellPage,
  topBar,
}) => {
  await page.goto('/');
  await topBar.login().click();
  await expect(appShellPage.heading('Login')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(appShellPage.heading(welcomeMessage)).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/#\/login$/);
  await expect(appShellPage.heading('Login')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/#\/login$/);
  await expect(appShellPage.heading('Login')).toBeVisible();
});
