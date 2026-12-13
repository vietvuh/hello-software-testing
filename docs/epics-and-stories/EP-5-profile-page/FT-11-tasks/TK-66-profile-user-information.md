# TK-66 Profile page: user information from the ID token

| Field | Value |
| --- | --- |
| Issue | [#99](https://github.com/vietvuh/hello-software-testing/issues/99) |
| Feature | [FT-11](../FT-11-profile-user-information.md) |
| Status | Done |
| Requirements | REQ-APP-18 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-64 |
| Estimate | M |

## Description

A user who logs in from the landing page and clicks **Profile** sees who they are signed in as,
read from the ID token in the browser.

Frontend task: work only in `frontend/`. Spec:
[.kiro/specs/tk-66-profile-user-information](../../../../.kiro/specs/tk-66-profile-user-information/requirements.md).

- A profile card from `useAuth0().user`: picture or initials, name, email with verification
  badge, nickname, user ID; the expiry of the ID token from `getIdTokenClaims()` (DEC-39).
- Fallbacks for missing claims (DEC-40).
- No backend call, and no raw token on the page.
- Component tests; update `frontend/design/`.

Login and access to the page are [TK-64](../FT-10-tasks/TK-64-profile-access-guard.md), which
must be merged first.

## Acceptance criteria

```gherkin
Scenario: Show user information
  Given I am signed in with all profile claims
  When I open http://<frontend>/#/profile
  Then I see my name, email with "Verified", nickname, user ID and session expiry
  And my picture or my initials

Scenario: Picture from the token
  Given my token has a picture claim
  Then that picture is shown

Scenario: Claim is missing
  Given a claim is absent or blank, or the picture does not load
  Then the page shows "Not provided", or my initials for the picture, and no error

Scenario: Email verification is shown
  Then "Verified" or "Not verified" follows email_verified, with no badge when it is absent

Scenario: Unusual values stay readable
  Given long or non-ASCII values
  Then they are shown whole, without horizontal scrolling

Scenario: Claims are shown as text
  Given a claim holds HTML
  Then it is shown as characters and nothing runs

Scenario: Token is not shown
  Then the page does not hold the raw ID, access or refresh token

Scenario: No backend call
  Then opening the Profile page sends nothing to the backend

Scenario: Login from the landing page
  Given I am on the landing page as a visitor
  When I click "Login", sign in and click "Profile"
  Then I see my information

Scenario: After logout the information is gone
  When I click "Logout"
  Then my information is no longer on any page

Scenario: Quality gate
  When I run the lint, type check, unit tests and build in frontend/
  Then they pass
```

## Test cases

Automated by [TK-67](TK-67-e2e-profile-user-information.md) ([test design](../../../test/FT-11/test-design.md)):

- [TC-PROF-01](../../../test/FT-11/test-cases/TC-PROF-01-TK-66-claims-shown.md) The profile shows the claims of the ID token
- [TC-PROF-02](../../../test/FT-11/test-cases/TC-PROF-02-TK-66-initials-without-picture.md) Initials are shown without a picture
- [TC-PROF-03](../../../test/FT-11/test-cases/TC-PROF-03-TK-66-picture-shown.md) The picture of the token is shown
- [TC-PROF-04](../../../test/FT-11/test-cases/TC-PROF-04-TK-66-broken-picture.md) A picture that does not load is replaced by initials
- [TC-PROF-05](../../../test/FT-11/test-cases/TC-PROF-05-TK-66-missing-claims.md) Missing claims are shown as Not provided
- [TC-PROF-06](../../../test/FT-11/test-cases/TC-PROF-06-TK-66-email-verification.md) The email badge follows email_verified
- [TC-PROF-07](../../../test/FT-11/test-cases/TC-PROF-07-TK-66-unusual-values.md) Long and non-ASCII values stay readable
- [TC-PROF-08](../../../test/FT-11/test-cases/TC-PROF-08-TK-66-markup-as-text.md) Markup in a claim is shown as text
- [TC-PROF-09](../../../test/FT-11/test-cases/TC-PROF-09-TK-66-tokens-not-shown.md) No raw token is on the page
- [TC-PROF-10](../../../test/FT-11/test-cases/TC-PROF-10-TK-66-no-backend-call.md) The profile page calls no API
- [TC-PROF-11](../../../test/FT-11/test-cases/TC-PROF-11-TK-66-after-reload.md) The information is shown again after a reload
- [TC-PROF-12](../../../test/FT-11/test-cases/TC-PROF-12-TK-66-real-login-from-landing.md) Log in from the landing page and see my information
- [TC-PROF-13](../../../test/FT-11/test-cases/TC-PROF-13-TK-66-real-tokens-not-shown.md) No real token is shown or stored
- [TC-PROF-14](../../../test/FT-11/test-cases/TC-PROF-14-TK-66-real-after-logout.md) After logout the information is gone

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, including login and the profile on the real tenant
