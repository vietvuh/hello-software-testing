# TK-60 Silent login on the landing and login pages

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-13](../FT-13-silent-login.md) |
| Status | In progress: implemented, not merged |
| Requirements | REQ-APP-23, REQ-NFR-01 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-58; for running against Auth0 also TK-26 (Allowed Web Origins) |
| Estimate | M |

## Description

A user who logged in before and opens the landing page (or the login page) again is signed in
without clicking, while their Auth0 session lasts.

Frontend task: work only in `frontend/`. Spec:
[.kiro/specs/tk-60-silent-login](../../../../.kiro/specs/tk-60-silent-login/requirements.md).

- `AuthProvider`: add `useRefreshTokensFallback` (without it a reload cannot restore the
  session) and `authorizeTimeoutInSeconds: 10` (DEC-34).
- Full-page fallback (OQ-13): when the hidden check removed the hint cookie, try once with a
  full-page `prompt=none` redirect, and come back to the same page. A failure of that attempt
  shows no message.
- Landing and login pages show `LoadingState` while the SDK is loading.
- `/#/login` for a signed-in user goes to `/`.
- Tokens stay in memory: `cacheLocation` stays `memory`.
- Component tests; update `frontend/design/`.

Not in this task: the greeting (FT-12), the Profile guard (FT-10).

## Acceptance criteria

```gherkin
Scenario: Landing page restores the session
  Given I logged in earlier and my Auth0 session is still valid
  When I open http://<frontend>/ again
  Then the top bar shows "Logout" without clicking "Login"

Scenario: Login page restores the session
  Given the same
  When I open http://<frontend>/#/login
  Then I am taken to http://<frontend>/ signed in

Scenario: Auth0 session expired
  Given the hint cookie exists but my Auth0 session has ended
  When I open the page
  Then I see the visitor view with "Login" and no error message
  And the next load does not contact Auth0

Scenario: Never logged in
  Given there is no hint cookie
  Then no request is sent to Auth0

Scenario: After logout
  Given I logged out
  When I open the app in a new tab
  Then I am not signed in again

Scenario: Tokens stay in memory
  Given a silent login succeeded
  Then localStorage, sessionStorage, IndexedDB and cookies contain no token

Scenario: Silent login needs the user
  Given Auth0 answers consent_required or interaction_required
  Then I see the visitor view with no error message

Scenario: Loading while the attempt runs
  Then a loading indicator is shown, with neither "Login" nor "Logout"

Scenario: Auth0 does not answer
  Given no answer within 10 seconds
  Then I see the visitor view and stay in the app

Scenario: Third-party cookies are blocked
  Given my Auth0 session is valid but the browser withholds its cookie from the hidden check
  Then one full-page check signs me in and returns me to the app

Scenario: Quality gate
  When I run the lint, type check, unit tests and build in frontend/
  Then they pass
```

## Test cases

Automated by [TK-61](TK-61-e2e-silent-login.md) ([test design](../../../test/FT-13/test-design.md)):

- [TC-SILENT-01](../../../test/FT-13/test-cases/TC-SILENT-01-TK-60-no-hint-no-request.md) Without the hint cookie Auth0 is not contacted
- [TC-SILENT-02](../../../test/FT-13/test-cases/TC-SILENT-02-TK-60-landing-restores.md) The landing page signs a returning user in
- [TC-SILENT-03](../../../test/FT-13/test-cases/TC-SILENT-03-TK-60-login-page-restores.md) The login page sends a returning user to the landing page
- [TC-SILENT-04](../../../test/FT-13/test-cases/TC-SILENT-04-TK-60-session-ended.md) An ended Auth0 session leaves a visitor, without an error
- [TC-SILENT-05](../../../test/FT-13/test-cases/TC-SILENT-05-TK-60-other-silent-errors.md) Consent or interaction needed leaves a visitor
- [TC-SILENT-06](../../../test/FT-13/test-cases/TC-SILENT-06-TK-60-loading-state.md) A loading state is shown while the attempt runs
- [TC-SILENT-07](../../../test/FT-13/test-cases/TC-SILENT-07-TK-60-no-answer.md) The attempt gives up after 10 seconds
- [TC-SILENT-08](../../../test/FT-13/test-cases/TC-SILENT-08-TK-60-blocked-cookie-fallback.md) A full-page check restores the session when the hidden one cannot
- [TC-SILENT-09](../../../test/FT-13/test-cases/TC-SILENT-09-TK-60-fallback-only-once.md) The check is not repeated after Auth0 said there is no session
- [TC-SILENT-10](../../../test/FT-13/test-cases/TC-SILENT-10-TK-60-reload-stays-signed-in.md) A reload keeps the user signed in
- [TC-SILENT-11](../../../test/FT-13/test-cases/TC-SILENT-11-TK-60-new-tab.md) A new tab is signed in
- [TC-SILENT-12](../../../test/FT-13/test-cases/TC-SILENT-12-TK-60-auth0-session-gone.md) When the Auth0 session is gone the user is a visitor
- [TC-SILENT-13](../../../test/FT-13/test-cases/TC-SILENT-13-TK-60-after-logout.md) After logout a new tab is not signed in
- [TC-SILENT-14](../../../test/FT-13/test-cases/TC-SILENT-14-TK-60-tokens-stay-in-memory.md) After a silent login no token is stored

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, including a reload and a new tab on the real tenant
