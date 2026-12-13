// The profile card on the real tenant. Cases: docs/test/FT-11/test-cases/
// The user's values and the tokens are never put into an assertion: a failure would print them.
import { browserStorage } from '../../../src/ui/flows/browser-storage';
import { logIn, type Login } from '../../../src/ui/flows/log-in';
import { expect, test } from '../../../src/fixtures/ui.fixture';
import type { ProfilePage } from '../../../src/ui/pages/profile.page';

// Start signed out. Traces and pictures would record the password, the tokens and the name.
test.use({
  storageState: { cookies: [], origins: [] },
  trace: 'off',
  video: 'off',
  screenshot: 'off',
});
test.describe.configure({ mode: 'default' });

interface UserClaims {
  name: string;
  email: string;
  email_verified: boolean;
  sub: string;
}

function claimsOf({ tokens }: Login): UserClaims {
  const payload = tokens.id_token.split('.')[1] ?? '';
  return JSON.parse(Buffer.from(payload, 'base64url').toString()) as UserClaims;
}

const badgeOf = (claims: UserClaims) => (claims.email_verified ? 'Verified' : 'Not verified');

/** True when the page holds the user's name, e-mail address or id. */
async function showsUser(profilePage: ProfilePage, claims: UserClaims): Promise<boolean> {
  const text = await profilePage.main.innerText();
  return [claims.name, claims.email, claims.sub].some((value) => text.includes(value));
}

test('TC-PROF-12 log in from the landing page and see my information @e2e', async ({
  page,
  topBar,
  profilePage,
}) => {
  const claims = claimsOf(await logIn(page));

  await topBar.profile().click();

  await expect(profilePage.value('Session expires')).toContainText(/\d{4}/);
  const shown = async (locator: ProfilePage['name'], expected: string) =>
    (await locator.innerText()).replace(/\s+/g, '') === expected.replace(/\s+/g, '');
  expect(await shown(profilePage.name, claims.name), 'name').toBe(true);
  expect(await shown(profilePage.value('Email'), claims.email + badgeOf(claims)), 'email').toBe(
    true,
  );
  expect(await shown(profilePage.value('User ID'), claims.sub), 'user id').toBe(true);
  await expect(profilePage.picture).toBeVisible();
});

test('TC-PROF-13 no real token is shown or stored @e2e', async ({ page, topBar, profilePage }) => {
  const { tokens } = await logIn(page);

  await topBar.profile().click();
  await expect(profilePage.value('Session expires')).toContainText(/\d{4}/);

  const html = await page.content();
  const stored = await browserStorage(page);
  for (const kind of ['access_token', 'refresh_token', 'id_token'] as const) {
    const token = tokens[kind];
    expect(token.length, kind).toBeGreaterThan(0);
    expect(html.includes(token), `${kind} is on the page`).toBe(false);
    expect(stored.includes(token), `${kind} is stored`).toBe(false);
  }
});

test('TC-PROF-14 after logout the information is gone @e2e', async ({
  page,
  topBar,
  profilePage,
  landingPage,
  loginPage,
}) => {
  const claims = claimsOf(await logIn(page));
  await topBar.profile().click();
  await expect(profilePage.value('Session expires')).toContainText(/\d{4}/);
  expect(await showsUser(profilePage, claims), 'the card shows the user').toBe(true);

  await topBar.logout().click();

  await expect(topBar.login()).toBeVisible();
  await expect(landingPage.heading).toBeVisible();

  await page.goBack();

  // Back leads to /#/profile, which a visitor may not see.
  await expect(loginPage.loginButton).toBeVisible();
  expect(await showsUser(profilePage, claims), 'the user is still shown').toBe(false);
});
