# FT-8 Frontend login with Auth0 (Authorization Code + PKCE)

| Field | Value |
| --- | --- |
| Issue | [#16](https://github.com/vietvuh/hello-software-testing/issues/16) |
| Epic | EP-4 |
| Status | In progress |
| Requirements | REQ-APP-15, 19; REQ-NFR-01 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, security |
| Design reference | [Auth0 Getting Started](../../references/Auth0-Getting-Started.md) §5 |

## Description

From the login page the user is redirected to Auth0, signs in against the Auth0 user pool,
and returns to the app with tokens obtained through the OAuth 2.0 Authorization Code flow
with PKCE. Tokens stay in memory. The user can log out.

## Scope

1. Login page `http://<frontend>/#/login` with a **Login** button (label to confirm, OQ-10).
2. Clicking it redirects to Auth0 `/authorize` with `response_type=code`, `state`, `nonce`,
   PKCE `code_challenge` (S256), the API `audience`, and
   `scope=openid profile email offline_access`, using settings from `config.json`.
3. Callback on `http://<frontend>/`: verify `state`, exchange `code` + `code_verifier` at
   Auth0 `/oauth/token` (public client, no secret), validate the ID token.
4. ID, access and refresh tokens held **in memory only**; renew the access token with the
   refresh token (rotation).
5. After login the user lands on `http://<frontend>/` in the signed-in state.
6. Logout clears tokens from memory, ends the Auth0 session (`/oidc/logout`), returns to `/`.
7. Login errors (user cancels, Auth0 error, `state` mismatch) show a message on the login
   page.

Implementation: `@auth0/auth0-react` with `cacheLocation: "memory"` and
`useRefreshTokens: true` (see `design.md`).

Out of scope: the greeting and the Profile link in the signed-in top bar (FT-12; the
**Logout** button is part of this feature, DEC-32), the Profile page (EP-5), and
automatic sign-in from an existing Auth0 session on page load (FT-13).

## Feature acceptance criteria

```gherkin
Scenario: Redirect to Auth0
  Given a visitor is on http://<frontend>/#/login
  When they click "Login"
  Then the browser goes to https://<auth0 domain>/authorize
  And the request has response_type=code, a state, a code_challenge with method S256 and
    the configured audience

Scenario: Successful login
  Given a test user exists in the Auth0 user pool
  When they sign in on Auth0
  Then they return to http://<frontend>/ signed in
  And an access token for the API is available in memory

Scenario: Tokens are not persisted in the browser
  Given a user is signed in
  Then localStorage and sessionStorage contain no tokens
  And no JavaScript-readable cookie contains a token

Scenario: State mismatch is rejected
  Given a callback arrives with a state the app did not create
  Then no tokens are requested and an error is shown

Scenario: User cancels on Auth0
  Given a visitor is on the Auth0 login page
  When they cancel
  Then they return to the app signed out with a message

Scenario: Logout
  Given a user is signed in
  When they log out
  Then the tokens are cleared, the Auth0 session ends and they see the visitor landing page
```

## Candidate stories

- Login page with Login button.
- Auth0 provider configured from `config.json`.
- Handle callback and errors.
- Keep tokens in memory and refresh silently.
- Logout.

## Tasks

| ID | Task | Depends on | Estimate | Status |
| --- | --- | --- | --- | --- |
| [TK-58](FT-8-tasks/TK-58-frontend-login-with-auth0.md) | Login and logout with Auth0, starting from the landing page | TK-17, TK-54 | M | In progress |
| [TK-59](FT-8-tasks/TK-59-e2e-login-logout.md) | E2E tests: login and logout | TK-41, TK-58 | M | In progress |

Test design: [docs/test/FT-8](../../test/FT-8/test-design.md).

## Test focus

- State transition: visitor → redirecting → signed in → logged out; error branch.
- Security checks on storage, `state` and PKCE parameters.
- E2E with an Auth0 test user (OQ-07).

## Dependencies

- FT-2 (config loading), FT-3 (Auth0 SPA application, callback URLs).

## Open questions

- OQ-10: button label "Login" or "Login with Auth0"? (current reading: "Login")
- OQ-25: logout through `/oidc/logout` or the SDK's `/v2/logout`?
