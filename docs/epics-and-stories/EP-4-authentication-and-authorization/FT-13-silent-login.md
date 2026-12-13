# FT-13 Silent login with an existing Auth0 session

| Field | Value |
| --- | --- |
| Issue | [#21](https://github.com/vietvuh/hello-software-testing/issues/21) |
| Epic | EP-4 |
| Status | In progress |
| Requirements | REQ-APP-23; REQ-NFR-01 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, security |
| Design reference | [Auth0 Getting Started](../../references/Auth0-Getting-Started.md) §5; [Auth0: Configure silent authentication](https://auth0.com/docs/authenticate/login/configure-silent-authentication) |

## Description

Tokens live in memory only, so a new tab or a page reload starts without them. If the user
still has an Auth0 session, the app gets fresh tokens automatically, without the user
clicking **Login**. If not, the page behaves as for a visitor.

## How it works

- After a login, Auth0 keeps its **own session cookie on the Auth0 domain**. The app never
  sees or stores it.
- The Auth0 SPA SDK also sets a small **hint cookie** on the app's domain,
  `auth0.<clientId>.is.authenticated`. It holds **no token**; it only says "this browser
  logged in before". No hint, no silent attempt (saves a round trip for visitors).
- On a fresh load of `/` or `/#/login`, if the hint exists, the app runs the Authorization
  Code flow with PKCE and `prompt=none`:
  - Auth0 session valid → Auth0 returns a code without showing a page → tokens are
    obtained and kept **in memory**.
  - No session → Auth0 returns `login_required` (or `consent_required`,
    `interaction_required`) → the app stays signed out.
- With `@auth0/auth0-react`, this is the SDK's start-up `checkSession` /
  `getTokenSilently` behaviour with `cacheLocation: "memory"`.

## Scope

1. On first load of the landing page and the login page, attempt silent login when the hint
   cookie is present.
2. Landing page: success → signed-in view with greeting (FT-12); `login_required` → visitor
   view with welcome message (FT-4).
3. Login page: success → redirect to `/` signed in, no click needed; `login_required` →
   show the **Login** button (FT-8).
4. Show a short loading state while the attempt runs; guarded pages (Profile, FT-10) wait
   for it before redirecting.
5. Logout (FT-8) ends the Auth0 session and clears the hint, so the next load does not
   sign the user back in.
6. Tokens remain in memory only. Refresh tokens are **not** moved to `localStorage`.

## Third-party cookie risk

The default silent check runs in a **hidden iframe** to the Auth0 domain. Browsers that block
third-party cookies (Safari, Firefox, and Chrome when blocking is on) don't send the Auth0
session cookie to that iframe, so the check returns `login_required` even when the user is
logged in. Mitigations, in order of preference:

1. **Auth0 custom domain** on the same site as the app (e.g. `login.example.com` for
   `app.example.com`), so the Auth0 cookie is first-party. Not possible on plain
   `localhost`; check plan availability.
2. **Top-level redirect** with `prompt=none` (`loginWithRedirect({ authorizationParams:
   { prompt: "none" } })`) instead of the iframe: a full-page round trip to Auth0 sends its
   cookie as first-party, then returns to the app.
3. Not used: refresh tokens in `localStorage` (breaks REQ-NFR-01).

For local development (FT-6) option 2 is the fallback. Choice recorded as OQ-13.

## Feature acceptance criteria

```gherkin
Scenario: Landing page restores the session
  Given I logged in earlier and my Auth0 session is still valid
  When I open http://<frontend>/ in a new tab
  Then I see "Hello <my name>" without clicking Login

Scenario: Login page restores the session
  Given I logged in earlier and my Auth0 session is still valid
  When I open http://<frontend>/#/login in a new tab
  Then I am taken to http://<frontend>/ signed in without clicking Login

Scenario: Auth0 session expired
  Given the hint cookie exists but my Auth0 session has ended
  When I open http://<frontend>/
  Then I see the welcome message and the Login button

Scenario: Never logged in
  Given there is no hint cookie
  When I open http://<frontend>/
  Then no request is sent to Auth0 and I see the welcome message

Scenario: After logout
  Given I logged out
  When I open http://<frontend>/ in a new tab
  Then I am not signed in again automatically

Scenario: Tokens stay in memory
  Given a silent login succeeded
  Then localStorage and sessionStorage contain no tokens
```

## Candidate stories

- Silent login on landing page start-up.
- Silent login on login page start-up.
- Loading state and guard coordination.
- Third-party-cookie fallback (top-level `prompt=none` redirect).

## Tasks

| ID | Task | Depends on | Estimate | Status |
| --- | --- | --- | --- | --- |
| [TK-60](FT-13-tasks/TK-60-silent-login.md) | Silent login on the landing and login pages | TK-58 | M | Done |
| [TK-61](FT-13-tasks/TK-61-e2e-silent-login.md) | E2E tests: silent login | TK-59, TK-60 | M | In progress |

Test design: [docs/test/FT-13](../../test/FT-13/test-design.md). Until FT-12 adds the greeting,
"signed in" is seen as **Logout** in the top bar.

## Findings (trial on the real tenant, Chromium)

- With the FT-8 settings a reload cannot restore the session; `useRefreshTokensFallback` does.
- After a silent `login_required` the SDK deletes the hint cookie.
- The hint cookie lives one day (SDK default `sessionCheckExpiryDays`), see OQ-26.
- With Chromium's third-party cookie blocking flag the hidden check still succeeded, so the
  blocked case is not confirmed in a real browser. With the hidden answer faked, the full-page
  check signed the test user in on the real tenant.

Firefox: the silent-login cases pass. WebKit has not been run.

## Test focus

- Decision table: hint cookie (yes/no) × Auth0 session (valid/expired) × third-party
  cookies (allowed/blocked) → result.
- E2E in Chromium, Firefox and WebKit (cookie behaviour differs).
- Security: hint cookie holds no token; no tokens in browser storage.

## Dependencies

- FT-8 (login, logout, auth state), FT-3 (Auth0 application: allowed web origins for silent
  auth), FT-4 and FT-12 (landing page views), FT-10 (guard waits for the attempt).

## Open questions

- OQ-13: which third-party-cookie mitigation to use (custom domain, top-level redirect, or
  both)?
- OQ-26: how long should the hint cookie live, compared with the Auth0 session lifetime?

## Bugs

| ID | Bug | Status |
| --- | --- | --- |
| [BUG-1](FT-13-silent-login/BUG-1-secured-login-times-out.md) | Login on the real tenant sometimes does not return to the app | Open |
