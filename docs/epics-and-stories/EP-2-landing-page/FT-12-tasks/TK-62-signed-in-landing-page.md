# TK-62 Signed-in landing page: greeting and Profile button

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-12](../FT-12-signed-in-landing-page.md) |
| Status | In progress: implemented, not merged |
| Requirements | REQ-APP-03, 16, 17 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-58, TK-60; for running against the backend also TK-27 (name claim) |
| Estimate | M |

## Description

A signed-in user is greeted by name on the landing page and can go to their profile.

Frontend task: work only in `frontend/`. The greeting API is implemented. Spec:
[.kiro/specs/tk-62-signed-in-landing-page](../../../../.kiro/specs/tk-62-signed-in-landing-page/requirements.md).

- Signed in: `/` calls `GET /backend/v0/greeting` with the access token from
  `getAccessTokenSilently()` and shows its `message`. `/hello` is not called.
- Loading state while the call runs; an alert when it fails (DEC-36).
- `401`, or no token can be obtained because the session is over: sign out in the app, with
  no redirect, and show the visitor view (DEC-35).
- Top bar when signed in: **Profile** (to `/#/profile`) and **Logout**.
- Component tests; update `frontend/design/`.

Not in this task: the profile page and its guard (FT-10, FT-11).

## Acceptance criteria

```gherkin
Scenario: Greeting for a signed-in user
  Given I am signed in as "Test Student"
  When I open http://<frontend>/
  Then the page shows "Hello Test Student"
  And the top bar shows "Profile" and "Logout" and no "Login"

Scenario: Profile button
  Given I am signed in and on the landing page
  When I click "Profile"
  Then the URL is http://<frontend>/#/profile

Scenario: Rejected token
  Given the backend answers /greeting with 401
  Then I see the visitor view with the welcome message and no error
  And the app stays on its own pages

Scenario: Loading the greeting
  Then a loading indicator is shown, and not the welcome message

Scenario: Greeting not available
  Given /greeting fails with anything but 401
  Then I see "Your greeting is not available right now. Please try again later."
  And I am still signed in

Scenario: Name is shown as text
  Given the greeting holds HTML
  Then it is shown as characters and nothing runs

Scenario: Visitor is unchanged
  Given I am not signed in
  Then I see the welcome message and "Login", and /greeting is not called

Scenario: Signed-in view after a fresh load
  Given silent login restores my session
  Then I see the greeting without clicking

Scenario: After logout the greeting is gone
  When I click "Logout"
  Then the visitor view shows no greeting

Scenario: Quality gate
  When I run the lint, type check, unit tests and build in frontend/
  Then they pass
```

## Test cases

Automated by [TK-63](TK-63-e2e-signed-in-landing-page.md) ([test design](../../../test/FT-12/test-design.md)):

- [TC-LAND-08](../../../test/FT-12/test-cases/TC-LAND-08-TK-62-greeting-shown.md) A signed-in user sees the greeting instead of the welcome message
- [TC-LAND-09](../../../test/FT-12/test-cases/TC-LAND-09-TK-62-signed-in-top-bar.md) The signed-in top bar has Profile and Logout
- [TC-LAND-10](../../../test/FT-12/test-cases/TC-LAND-10-TK-62-profile-button.md) Profile leads to the profile page
- [TC-LAND-11](../../../test/FT-12/test-cases/TC-LAND-11-TK-62-greeting-loading.md) A loading state is shown while the greeting is fetched
- [TC-LAND-12](../../../test/FT-12/test-cases/TC-LAND-12-TK-62-rejected-token.md) A rejected token signs the user out
- [TC-LAND-13](../../../test/FT-12/test-cases/TC-LAND-13-TK-62-greeting-unavailable.md) A failed greeting keeps the user signed in
- [TC-LAND-14](../../../test/FT-12/test-cases/TC-LAND-14-TK-62-greeting-markup.md) The greeting is shown as text
- [TC-LAND-15](../../../test/FT-12/test-cases/TC-LAND-15-TK-62-visitor-unchanged.md) A visitor gets no greeting and no private call
- [TC-LAND-16](../../../test/FT-12/test-cases/TC-LAND-16-TK-62-greeting-after-login.md) A test user logs in and is greeted by name
- [TC-LAND-17](../../../test/FT-12/test-cases/TC-LAND-17-TK-62-greeting-after-reload.md) The greeting comes back after a reload
- [TC-LAND-18](../../../test/FT-12/test-cases/TC-LAND-18-TK-62-greeting-profile-logout.md) Login, greeting, profile and logout in one flow

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, including the greeting on the real tenant
