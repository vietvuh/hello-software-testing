# TK-64 Profile access guard and login from the landing page

| Field | Value |
| --- | --- |
| Issue | [#97](https://github.com/vietvuh/hello-software-testing/issues/97) |
| Feature | [FT-10](../FT-10-profile-access-guard.md) |
| Status | Done |
| Requirements | REQ-APP-22 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-58, TK-60, TK-62 |
| Estimate | M |

## Description

Only signed-in users see the Profile page. A user can sign in starting from the landing page
(**Login** in the top bar) and then open **Profile**; a visitor who opens `/#/profile` is sent
to the login page and comes back to Profile after signing in.

Frontend task: work only in `frontend/`. Spec:
[.kiro/specs/tk-64-profile-access-guard](../../../../.kiro/specs/tk-64-profile-access-guard/requirements.md).

- A `RequireAuth` guard on `/#/profile`: loading state while the SDK is loading, redirect to
  `/#/login` (replacing the history entry) for a visitor.
- Return to `/#/profile` after the login that follows the redirect (DEC-37).
- Run the full-page silent check from `/#/profile` too (DEC-38).
- Component tests; update `frontend/design/`.

Not in this task: what the profile page shows (FT-11).

Merge together with [TK-65](TK-65-e2e-profile-access-guard.md): TC-SHELL-01 changes.

## Acceptance criteria

```gherkin
Scenario: Visitor is redirected to Login
  Given I am not signed in
  When I open http://<frontend>/#/profile
  Then I am on http://<frontend>/#/login

Scenario: The redirect is not a history step
  Given I was redirected from /#/profile
  When I press Back
  Then I am on the page before /#/profile

Scenario: Signed-in user stays on Profile
  Given I am signed in
  When I open or reload http://<frontend>/#/profile
  Then the Profile page is shown

Scenario: Loading while the session is checked
  Given the session check has not finished
  Then a loading indicator is shown, and I am not redirected

Scenario: Return to Profile after login
  Given I was redirected from /#/profile to /#/login
  When I sign in, at the first or a later attempt
  Then I land on /#/profile

Scenario: Login from the landing page
  Given I am on the landing page as a visitor
  When I click "Login" and sign in
  Then I am on the landing page with my greeting
  And "Profile" opens the Profile page

Scenario: After logout Profile is no longer reachable
  Given I was signed in and I logged out
  When I open http://<frontend>/#/profile
  Then I am on http://<frontend>/#/login

Scenario: Quality gate
  When I run the lint, type check, unit tests and build in frontend/
  Then they pass
```

## Test cases

Automated by [TK-65](TK-65-e2e-profile-access-guard.md) ([test design](../../../test/FT-10/test-design.md)):

- [TC-GUARD-01](../../../test/FT-10/test-cases/TC-GUARD-01-TK-64-visitor-redirected.md) A visitor is redirected from Profile to Login
- [TC-GUARD-02](../../../test/FT-10/test-cases/TC-GUARD-02-TK-64-back-after-redirect.md) Back after the redirect does not loop to Login
- [TC-GUARD-03](../../../test/FT-10/test-cases/TC-GUARD-03-TK-64-signed-in-stays.md) A signed-in user opens Profile directly
- [TC-GUARD-04](../../../test/FT-10/test-cases/TC-GUARD-04-TK-64-loading-state.md) Loading is shown while the session is checked
- [TC-GUARD-05](../../../test/FT-10/test-cases/TC-GUARD-05-TK-64-session-ended.md) An ended Auth0 session leads to Login
- [TC-GUARD-06](../../../test/FT-10/test-cases/TC-GUARD-06-TK-64-blocked-cookie-restored.md) A blocked cookie still restores Profile
- [TC-GUARD-07](../../../test/FT-10/test-cases/TC-GUARD-07-TK-64-other-silent-errors.md) Other silent errors lead to Login
- [TC-GUARD-08](../../../test/FT-10/test-cases/TC-GUARD-08-TK-64-return-after-login.md) Login after the redirect returns to Profile
- [TC-GUARD-09](../../../test/FT-10/test-cases/TC-GUARD-09-TK-64-return-after-retry.md) A cancelled login, then a retry, still returns to Profile
- [TC-GUARD-10](../../../test/FT-10/test-cases/TC-GUARD-10-TK-64-login-from-landing.md) Login from the landing page, then open Profile
- [TC-GUARD-11](../../../test/FT-10/test-cases/TC-GUARD-11-TK-64-real-redirect-and-return.md) A visitor opens Profile, logs in and lands on it
- [TC-GUARD-12](../../../test/FT-10/test-cases/TC-GUARD-12-TK-64-real-login-from-landing.md) Log in from the landing page and reload Profile
- [TC-GUARD-13](../../../test/FT-10/test-cases/TC-GUARD-13-TK-64-real-after-logout.md) After logout Profile is not reachable

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, including login and reload on the real tenant
