// The profile access guard on the real tenant. Cases: docs/test/FT-10/test-cases/
import { env } from '../../../src/config/env';
import { expect, test } from '../../../src/fixtures/ui.fixture';
import { logIn, signInOnAuth0 } from '../../../src/ui/flows/log-in';

// Start signed out. Traces and pictures would record the password, the tokens and the name.
test.use({
  storageState: { cookies: [], origins: [] },
  trace: 'off',
  video: 'off',
  screenshot: 'off',
});
test.describe.configure({ mode: 'default' });

const loginUrl = /\/#\/login$/;
const profileUrl = /\/#\/profile$/;

test('TC-GUARD-11 a visitor opens Profile, logs in and lands on it @e2e', async ({
  page,
  profilePage,
  loginPage,
}) => {
  await profilePage.goto();
  await expect(loginPage.loginButton).toBeVisible();
  await expect(page).toHaveURL(loginUrl);

  await loginPage.startLogin();
  await signInOnAuth0(page);

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
});

test('TC-GUARD-12 log in from the landing page and reload Profile @e2e', async ({
  page,
  profilePage,
  topBar,
}) => {
  await logIn(page);

  await topBar.profile().click();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.logout()).toBeVisible();

  await page.reload();

  await expect(profilePage.heading).toBeVisible();
  await expect(page).toHaveURL(profileUrl);
  await expect(topBar.logout()).toBeVisible();
});

test('TC-GUARD-13 after logout Profile is not reachable @e2e', async ({
  page,
  profilePage,
  loginPage,
  landingPage,
  topBar,
}) => {
  await logIn(page);
  await topBar.profile().click();
  await expect(profilePage.heading).toBeVisible();

  await topBar.logout().click();
  await expect(topBar.login()).toBeVisible();
  await expect(page).toHaveURL(env.redirectUri);
  await expect(landingPage.heading).toBeVisible();

  await profilePage.goto();

  await expect(loginPage.loginButton).toBeVisible();
  await expect(page).toHaveURL(loginUrl);
  await expect(profilePage.heading).toHaveCount(0);
});
