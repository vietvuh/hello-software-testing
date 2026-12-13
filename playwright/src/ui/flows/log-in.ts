// Log in on the real tenant through the app, as a user does it.
import { expect, type Page, type Request } from '@playwright/test';
import { env } from '../../config/env';
import { Auth0LoginPage } from '../pages/auth0-login.page';

export interface Login {
  authorize: Request;
  token: Request;
  tokens: { access_token: string; id_token: string; refresh_token: string };
}

/** From Universal Login back to the app, signed in. */
export async function signInOnAuth0(page: Page): Promise<void> {
  const auth0 = new Auth0LoginPage(page);
  await auth0.login(env.username, env.password);
  const signedIn = page.getByRole('button', { name: 'Logout' }).waitFor();
  await auth0.acceptConsentIfAsked(signedIn);
  await signedIn;
}

/** From the landing page to signed in, as a user does it. */
export async function logIn(page: Page): Promise<Login> {
  const context = page.context();
  const authorizeRequest = context.waitForEvent('request', (r) =>
    r.url().startsWith(`https://${env.auth0Domain}/authorize?`),
  );
  const tokenResponse = context.waitForEvent(
    'response',
    (r) => r.url().endsWith('/oauth/token') && r.request().method() === 'POST',
  );

  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Login' }).click();
  await page.getByRole('main').getByRole('button', { name: 'Login' }).click();

  await signInOnAuth0(page);

  const response = await tokenResponse;
  expect(response.status(), 'token exchange').toBe(200);
  return {
    authorize: await authorizeRequest,
    token: response.request(),
    tokens: (await response.json()) as Login['tokens'],
  };
}
