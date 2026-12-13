# TK-58 Login and logout with Auth0, starting from the landing page

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-8](../FT-8-frontend-login-with-auth0.md) |
| Status | In progress: implemented, not merged |
| Requirements | REQ-APP-15, REQ-APP-19, REQ-NFR-01 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-17, TK-54; for running against Auth0 also TK-25, TK-26, TK-28 |
| Estimate | M |

## Description

A visitor on the landing page clicks **Login** in the top bar, then **Login** on the login
page, signs in on Auth0 and comes back to the landing page signed in. They can log out.

Frontend task: work only in `frontend/`, following
[frontend/design/](../../../../frontend/design/) and
[src/auth/README.md](../../../../frontend/src/auth/README.md).

- Install `@auth0/auth0-react`. Mount `Auth0Provider` in `app/providers.tsx` with `domain`,
  `clientId`, `audience`, `redirectUri` and `scope` from `useConfig().idp.auth0`,
  `cacheLocation: "memory"` and `useRefreshTokens: true`.
- `LoginPage`: a **Login** button (OQ-10) that calls `loginWithRedirect()`.
- The top bar **Login** link on the landing page stays as it is (it opens `/#/login`).
- While the SDK is loading, show `LoadingState`; do not show visitor or signed-in controls
  that would flip a moment later.
- Callback on `/`: after success remove `code` and `state` from the address. On any failure
  (cancel, Auth0 error, `state` mismatch, exchange refused) go to `/#/login`, remove the
  callback parameters and show an `Alert` (role `alert`) with exactly
  "Login did not complete. Please try again." (DEC-33). Show no error code or description.
- Signed in: the top bar shows **Logout** instead of **Login** (DEC-32). Logout calls
  `logout()` with `returnTo` the configured `redirectUri` (endpoint: OQ-25).
- No token in `localStorage`, `sessionStorage`, IndexedDB or a JavaScript-readable cookie.
- Component tests with the Auth0 hook mocked (replace `test/authStub.tsx`): button, errors,
  top bar states, provider settings.
- Update `frontend/design/` and `src/auth/README.md`.

Not in this task: the greeting and **Profile** link (FT-12), the profile guard (FT-10),
silent login after a reload (FT-13).

## Acceptance criteria

```gherkin
Scenario: Visitor starts from the landing page
  Given a visitor is on http://<frontend>/
  When they click "Login" in the top bar
  Then the login page shows a "Login" button

Scenario: Redirect to Auth0
  Given a visitor is on the login page
  When they click "Login"
  Then the browser goes to https://<domain>/authorize with response_type=code, a new state
    and nonce, a code_challenge with method S256, the configured audience and scope

Scenario: Successful login
  Given a test user signs in on Auth0
  Then they return to http://<frontend>/ with no code or state in the address
  And the top bar shows "Logout" and no "Login"

Scenario: Tokens are not persisted in the browser
  Given a user is signed in
  Then no token is in localStorage, sessionStorage, IndexedDB or a readable cookie

Scenario: State mismatch is rejected
  Given a callback arrives with a state the app did not create
  Then no tokens are requested
  And the login page says "Login did not complete. Please try again."

Scenario: User cancels on Auth0
  When the user cancels on Auth0
  Then they are on the login page, signed out, with the same message

Scenario: Auth0 reports an error
  When Auth0 returns any other error
  Then the same message is shown, without the error code or description

Scenario: Code exchange fails
  Given the token endpoint refuses the code
  Then the same message is shown and the user is signed out

Scenario: Try again after an error
  Given the message is shown
  When the user clicks "Login"
  Then a new login starts

Scenario: Logout
  Given a user is signed in
  When they click "Logout"
  Then the tokens are cleared, the Auth0 session ends
  And they see the visitor landing page with "Login"

Scenario: Quality gate
  When I run the lint, type check, unit tests and build in frontend/
  Then they pass
```

## Test cases

Automated by [TK-59](TK-59-e2e-login-logout.md) ([test design](../../../test/FT-8/test-design.md)):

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

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, including one manual login and logout on the real tenant
