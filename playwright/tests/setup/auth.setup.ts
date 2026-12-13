// Logs in once per run with the Authorization Code flow and PKCE, the flow the frontend uses,
// and keeps the tokens for the secured tests. It does not need the frontend: Playwright plays
// its part and reads the code from the redirect (DEC-30).
import { saveTokens, type TokenResponse } from '../../src/auth/token.store';
import { STORAGE_STATE } from '../../src/auth/auth.paths';
import { codeChallenge, randomText } from '../../src/auth/pkce';
import { env } from '../../src/config/env';
import { Auth0LoginPage } from '../../src/ui/pages/auth0-login.page';
import { expect, test as setup } from '@playwright/test';

setup('log in through the Authorization Code flow', async ({ page, request }) => {
  const verifier = randomText();
  const state = randomText();
  const authorize = new URL(`https://${env.auth0Domain}/authorize`);
  authorize.search = new URLSearchParams({
    response_type: 'code',
    client_id: env.clientId,
    redirect_uri: env.redirectUri,
    audience: env.audience, // without it the access token is not a JWT for our API
    scope: 'openid profile email',
    state,
    code_challenge: codeChallenge(verifier),
    code_challenge_method: 'S256',
  }).toString();

  // Listen before the login starts. The request is seen even when no frontend is running.
  const callback = page.waitForRequest((r) => r.url().startsWith(`${env.redirectUri}?`));
  await page.goto(authorize.toString());
  const loginPage = new Auth0LoginPage(page);
  await loginPage.login(env.username, env.password);
  await loginPage.acceptConsentIfAsked(callback);

  const answer = new URL((await callback).url()).searchParams;
  expect(answer.get('error_description'), 'Auth0 refused the login').toBeNull();
  expect(answer.get('state')).toBe(state);

  const response = await request.post(env.tokenUrl, {
    form: {
      grant_type: 'authorization_code',
      client_id: env.clientId,
      code_verifier: verifier,
      code: answer.get('code') ?? '',
      redirect_uri: env.redirectUri,
    },
  });
  expect(response.status(), 'token exchange (is the Auth0 app a Single Page Application?)').toBe(
    200,
  );

  saveTokens((await response.json()) as TokenResponse);
  await page.context().storageState({ path: STORAGE_STATE });
});
