// The signed-in landing page on the real tenant and backend. Cases: docs/test/FT-12/test-cases/
// The user's name and the tokens are never put into an assertion: a failure would print them.
import { env } from '../../../src/config/env';
import { expect, test } from '../../../src/fixtures/ui.fixture';
import { logIn, type Login } from '../../../src/ui/flows/log-in';
import type { LandingPage } from '../../../src/ui/pages/landing.page';

// Start signed out. Traces and pictures would record the password, the tokens and the name.
test.use({
  storageState: { cookies: [], origins: [] },
  trace: 'off',
  video: 'off',
  screenshot: 'off',
});
test.describe.configure({ mode: 'default' });

/** What the backend answers for this token: the `full-name` claim, else `sub` (DEC-31). */
function greetingFor({ tokens }: Login): string {
  const payload = tokens.access_token.split('.')[1] ?? '';
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
    'full-name'?: string;
    sub?: string;
  };
  return `Hello ${String(claims['full-name'] || claims.sub)}`;
}

/** Waits until the page heading is the greeting, comparing without printing it. */
const expectGreeting = (landingPage: LandingPage, greeting: string) =>
  expect
    .poll(async () => (await landingPage.heading.allInnerTexts()).join() === greeting, {
      message: 'the heading is "Hello <name>" for the signed-in user',
    })
    .toBe(true);

test('TC-LAND-16 a test user logs in and is greeted by name @e2e', async ({
  page,
  topBar,
  landingPage,
}) => {
  const login = await logIn(page);

  await expectGreeting(landingPage, greetingFor(login));
  await expect(page).toHaveURL(env.redirectUri);
  await expect(topBar.profile()).toBeVisible();
  await expect(topBar.logout()).toBeVisible();
});

test('TC-LAND-17 the greeting comes back after a reload @e2e', async ({
  page,
  topBar,
  landingPage,
}) => {
  const login = await logIn(page);
  await expectGreeting(landingPage, greetingFor(login));

  await page.reload();

  await expectGreeting(landingPage, greetingFor(login));
  await expect(topBar.profile()).toBeVisible();
  await expect(topBar.logout()).toBeVisible();
});

test('TC-LAND-18 login, greeting, profile and logout in one flow @e2e', async ({
  page,
  topBar,
  landingPage,
}) => {
  const greeting = greetingFor(await logIn(page));
  await expectGreeting(landingPage, greeting);

  await topBar.profile().click();
  await expect(page).toHaveURL(/\/#\/profile$/);

  await topBar.logout().click();

  await expect(topBar.login()).toBeVisible();
  await expect(page).toHaveURL(env.redirectUri);
  await expect(landingPage.heading).toBeVisible();
  const body = await page.locator('body').innerText();
  expect(body.includes(greeting), 'the greeting is still on the page').toBe(false);
});
