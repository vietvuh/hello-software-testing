# FT-10 Profile access guard

| Field | Value |
| --- | --- |
| Issue | [#18](https://github.com/vietvuh/hello-software-testing/issues/18) |
| Epic | EP-5 |
| Status | Draft |
| Requirements | REQ-APP-22 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, security |

## Description

The Profile page is for signed-in users only. A visitor who opens it is redirected to the
Login page.

## Scope

1. Route guard on `/#/profile`: if the user is not signed in (no valid tokens in memory, no
   silent session restore), redirect to `/#/login`.
2. While the auth state is still loading (e.g. silent login after reload, FT-13), show a loading
   indicator instead of redirecting too early.
3. After signing in from that redirect, the user returns to the Profile page (proposed,
   OQ-11).

## Feature acceptance criteria

```gherkin
Scenario: Visitor is redirected to Login
  Given I am not signed in
  When I open http://<frontend>/#/profile
  Then I am redirected to http://<frontend>/#/login

Scenario: Signed-in user stays on Profile
  Given I am signed in
  When I open http://<frontend>/#/profile
  Then the Profile page is shown

Scenario: After logout Profile is no longer reachable
  Given I was signed in and I log out
  When I open http://<frontend>/#/profile
  Then I am redirected to http://<frontend>/#/login

Scenario: Return to Profile after login (proposed)
  Given I was redirected from /#/profile to /#/login
  When I sign in successfully
  Then I land on /#/profile
```

## Candidate stories

- Guard the Profile route with redirect to Login.
- Loading state while auth state resolves.
- Return to the requested page after login.

## Test focus

- State transition: visitor / loading / signed in / logged out × open `/#/profile`.
- Page reload while signed in (tokens in memory are lost; silent restore or redirect).

## Tasks

| ID | Task | Status |
| --- | --- | --- |
| [TK-64](FT-10-tasks/TK-64-profile-access-guard.md) | Profile access guard and login from the landing page (frontend) | In progress |
| [TK-65](FT-10-tasks/TK-65-e2e-profile-access-guard.md) | E2E tests with Playwright | In progress |

Test design: [docs/test/FT-10](../../test/FT-10/test-design.md).

## Dependencies

- FT-8 (login and auth state).

## Open questions

- OQ-11: after login from the redirect, return to `/#/profile` or always to `/`? Proposed: `/#/profile`
  ([DEC-37](../../requirements/decisions.md)).
- [DEC-38](../../requirements/decisions.md) (Proposed): the full-page silent check also runs from `/#/profile`.
