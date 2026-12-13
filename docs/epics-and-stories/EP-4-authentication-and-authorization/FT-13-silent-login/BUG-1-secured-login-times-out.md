# BUG-1 Login on the real tenant sometimes does not return to the app

| Field | Value |
| --- | --- |
| Issue | [#101](https://github.com/vietvuh/hello-software-testing/issues/101) |
| Feature | [FT-13](../FT-13-silent-login.md); the login flow itself is [FT-8](../FT-8-frontend-login-with-auth0.md) |
| Status | Open, cause not known |
| Type | Intermittent failure; not yet confirmed as an application defect |
| Priority | Medium (proposed) |
| Found | 2026-12-13, secured Playwright run of the silent-login tests |
| Test cases | [TC-SILENT-13](../../../test/FT-13/test-cases/TC-SILENT-13-TK-60-after-logout.md) (Chromium), [TC-SILENT-12](../../../test/FT-13/test-cases/TC-SILENT-12-TK-60-auth0-session-gone.md) (Firefox) |

## Summary

After the test user's name and password are submitted on Auth0 Universal Login, the app
sometimes does not come back signed in. The test waits 30 seconds for **Logout** and times out.
Neither test reaches the behaviour it checks: both fail while logging in.

## Steps to reproduce

1. Start the stack with `docker compose up -d --build`, with real tenant settings.
2. In `playwright/`, run the secured silent-login tests in all three browsers in parallel:

   ```bash
   npx playwright test tests/e2e/secured/silent-login --project=e2e-auth --project=e2e-auth-firefox --project=e2e-auth-webkit
   ```

It does not happen on every run (see [Reproduction](#reproduction)).

## Expected result

After the credentials are submitted, the app is on `/`, signed in, with **Logout** in the top
bar, and `POST /oauth/token` has answered `200`.

## Actual result

- **Logout** did not appear within the 30 second test timeout.
- No answer to `POST /oauth/token` was seen.
- Auth0's consent button **Accept** did not appear either.

## Evidence

Errors in the HTML report for TC-SILENT-13:

![Report: test timeout of 30000 ms while waiting for the Logout button and the token response](assets/BUG-1-report-errors.png)

Test steps: the username, password and submit steps passed; the waits after them failed.

![Report: login steps passed, then the waits for the token response, Logout and Accept failed](assets/BUG-1-report-test-steps.png)

Error context written by Playwright:

- [TC-SILENT-13, Chromium](assets/BUG-1-error-context-TC-SILENT-13-chromium.md)
- [TC-SILENT-12, Firefox](assets/BUG-1-error-context-TC-SILENT-12-firefox.md) (same errors, same run)

## Reproduction

| Run on 2026-12-13 | Result |
| --- | --- |
| Run that found it (silent-login tests, public and secured, three browsers) | TC-SILENT-12 (Firefox) and TC-SILENT-13 (Chromium) failed |
| TC-SILENT-13 alone, Chromium, 3 times | 3 passed |
| Secured silent-login tests, three browsers in parallel, once | 18 passed |

## Analysis

What the evidence shows: the browser did not get back to the app far enough to exchange the
code for tokens. It does not show what Auth0 displayed: the tests record no trace or screenshot,
and the page snapshot is turned off because it can hold personal data.

Possible causes, **none confirmed**:

- Auth0 slowed down or challenged the login (rate limit, attack protection, CAPTCHA). Many
  logins of one test user run close together.
- Universal Login answered later than the 30 second timeout allows.
- The submit click did not submit the form.

## Next steps

1. Look in the Auth0 dashboard logs for the test user at the time of the run.
2. Make the failure say where the browser stopped, without printing the query string (it holds
   the login `state` and `code`). Suggested change to `signInOnAuth0` in
   `playwright/src/ui/flows/log-in.ts`, not applied:

   ```ts
   try {
     await auth0.acceptConsentIfAsked(signedIn);
     await signedIn;
   } catch (error) {
     const { origin, pathname } = new URL(page.url());
     throw new Error(`Login did not return to the app; the browser is on ${origin}${pathname}`, {
       cause: error,
     });
   }
   ```

3. If Auth0 limits the logins, run the secured projects with fewer workers, or reuse the session
   of the `setup` project where a test does not check the login itself. A longer timeout alone
   would hide the problem.

## Acceptance criteria

```gherkin
Scenario: The cause is known
  Given the login fails again
  Then the report or the Auth0 log says why

Scenario: Secured tests are stable
  When the secured silent-login tests run 10 times in three browsers
  Then every run passes
```
