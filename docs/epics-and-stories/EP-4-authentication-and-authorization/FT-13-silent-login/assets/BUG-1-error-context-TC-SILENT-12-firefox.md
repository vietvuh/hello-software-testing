# Test info

- Name: tests/e2e/secured/silent-login.spec.ts >> TC-SILENT-12 an ended Auth0 session leaves a visitor @e2e
- Location: tests/e2e/secured/silent-login.spec.ts:70:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.waitFor: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Logout' }) to be visible

```

```
Error: browserContext.waitForEvent: Test timeout of 30000ms exceeded.
```

# Test source

```ts
  1  | // Log in on the real tenant through the app, as a user does it.
  2  | import { expect, type Page, type Request } from '@playwright/test';
  3  | import { env } from '../../config/env';
  4  | import { Auth0LoginPage } from '../pages/auth0-login.page';
  5  | 
  6  | export interface Login {
  7  |   authorize: Request;
  8  |   token: Request;
  9  |   tokens: { access_token: string; id_token: string; refresh_token: string };
  10 | }
  11 | 
  12 | /** From Universal Login back to the app, signed in. */
  13 | export async function signInOnAuth0(page: Page): Promise<void> {
  14 |   const auth0 = new Auth0LoginPage(page);
  15 |   await auth0.login(env.username, env.password);
  16 |   const signedIn = page.getByRole('button', { name: 'Logout' }).waitFor();
  17 |   await auth0.acceptConsentIfAsked(signedIn);
  18 |   await signedIn;
  19 | }
  20 | 
  21 | /** From the landing page to signed in, as a user does it. */
  22 | export async function logIn(page: Page): Promise<Login> {
  23 |   const context = page.context();
  24 |   const authorizeRequest = context.waitForEvent('request', (r) =>
  25 |     r.url().startsWith(`https://${env.auth0Domain}/authorize?`),
  26 |   );
> 27 |   const tokenResponse = context.waitForEvent(
     |                                 ^ Error: browserContext.waitForEvent: Test timeout of 30000ms exceeded.
  28 |     'response',
  29 |     (r) => r.url().endsWith('/oauth/token') && r.request().method() === 'POST',
  30 |   );
  31 | 
  32 |   await page.goto('/');
  33 |   await page.getByRole('banner').getByRole('link', { name: 'Login' }).click();
  34 |   await page.getByRole('main').getByRole('button', { name: 'Login' }).click();
  35 | 
  36 |   await signInOnAuth0(page);
  37 | 
  38 |   const response = await tokenResponse;
  39 |   expect(response.status(), 'token exchange').toBe(200);
  40 |   return {
  41 |     authorize: await authorizeRequest,
  42 |     token: response.request(),
  43 |     tokens: (await response.json()) as Login['tokens'],
  44 |   };
  45 | }
  46 | 
```