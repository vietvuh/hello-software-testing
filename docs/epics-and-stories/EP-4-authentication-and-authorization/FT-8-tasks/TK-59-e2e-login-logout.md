# TK-59 E2E tests: login and logout

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-8](../FT-8-frontend-login-with-auth0.md) |
| Status | In progress: all cases automated, not merged |
| Requirements | REQ-APP-15, REQ-APP-19, REQ-NFR-01, REQ-TST-04, REQ-TST-07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-58; for the secured cases also TK-25, TK-26, TK-28 |
| Estimate | M |

## Description

Automate the FT-8 cases with Playwright.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

1. **First**, check that `page.route` or `context.route` sees the SDK's `/oauth/token` call,
   which comes from a web worker (see
   [Risks](../../../test/FT-8/test-design.md#risks)).
2. Public cases, TC-LOGIN-01 to 08, in `tests/e2e/public/login.spec.ts`:
   - an `auth0Stub` fixture in `src/fixtures/ui.fixture.ts` that answers `/authorize` and
     `/oauth/token` on the stubbed domain and records the requests;
   - a `LoginPage` Page Object (`src/ui/pages/login.page.ts`), and `logout()` on `TopBar`.
3. Secured cases, TC-LOGIN-09 to 11 and TC-LOGOUT-01, 02, in
   `tests/e2e/secured/login.spec.ts`:
   - log in through the app, reusing `Auth0LoginPage`; start with an empty `storageState`;
   - set `trace`, `video` and `screenshot` to `off` for this file;
   - never put a token or the password in an assertion message or a test title.
4. Update `playwright/design/` and `playwright/README.md`.

Test cases ([test design](../../../test/FT-8/test-design.md)):

- [TC-LOGIN-01](../../../test/FT-8/test-cases/TC-LOGIN-01-TK-58-login-page-shows-button.md) A visitor reaches the Login button from the landing page
- [TC-LOGIN-02](../../../test/FT-8/test-cases/TC-LOGIN-02-TK-58-authorize-request.md) Login sends an Authorization Code request with PKCE
- [TC-LOGIN-03](../../../test/FT-8/test-cases/TC-LOGIN-03-TK-58-fresh-values-per-attempt.md) Every login attempt uses new state, nonce and code challenge
- [TC-LOGIN-04](../../../test/FT-8/test-cases/TC-LOGIN-04-TK-58-user-cancels.md) Cancelling on Auth0 returns to the app signed out with a message
- [TC-LOGIN-05](../../../test/FT-8/test-cases/TC-LOGIN-05-TK-58-auth0-error-no-details.md) An Auth0 error shows a message without technical details
- [TC-LOGIN-06](../../../test/FT-8/test-cases/TC-LOGIN-06-TK-58-state-mismatch.md) A callback with a state the app did not create is rejected
- [TC-LOGIN-07](../../../test/FT-8/test-cases/TC-LOGIN-07-TK-58-token-exchange-fails.md) A failed code exchange leaves the user signed out
- [TC-LOGIN-08](../../../test/FT-8/test-cases/TC-LOGIN-08-TK-58-retry-after-error.md) Login can be tried again after an error
- [TC-LOGIN-09](../../../test/FT-8/test-cases/TC-LOGIN-09-TK-58-successful-login.md) A test user signs in from the landing page
- [TC-LOGIN-10](../../../test/FT-8/test-cases/TC-LOGIN-10-TK-58-code-exchange-pkce.md) The code is exchanged with PKCE and no secret, for an API token
- [TC-LOGIN-11](../../../test/FT-8/test-cases/TC-LOGIN-11-TK-58-tokens-not-stored.md) No token is stored in the browser
- [TC-LOGOUT-01](../../../test/FT-8/test-cases/TC-LOGOUT-01-TK-58-logout.md) Logout returns to the visitor landing page
- [TC-LOGOUT-02](../../../test/FT-8/test-cases/TC-LOGOUT-02-TK-58-auth0-session-ended.md) After logout Auth0 asks for the credentials again

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given only the frontend is running and no AUTH0_* variable is set
  When I run "npm run test:e2e:public"
  Then a test titled with each of TC-LOGIN-01 to 08 and tagged @e2e passes
  And the earlier public E2E tests still pass

Scenario: Secured cases pass with a real login
  Given the stack is running and the test user's credentials are set
  When I run the e2e-auth project
  Then TC-LOGIN-09 to 11 and TC-LOGOUT-01 and 02 pass

Scenario: A missing check is caught
  Given the login page shows nothing when Auth0 returns an error
  When I run the public login tests
  Then TC-LOGIN-04 fails

Scenario: No secret in the output
  When the secured cases have run, pass or fail
  Then no trace, video or screenshot of them exists
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
