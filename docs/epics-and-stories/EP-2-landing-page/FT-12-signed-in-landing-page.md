# FT-12 Signed-in landing page with personal greeting

| Field | Value |
| --- | --- |
| Issue | [#20](https://github.com/vietvuh/hello-software-testing/issues/20) |
| Epic | EP-2 |
| Status | In progress |
| Requirements | REQ-APP-03, 16, 17 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, backend |

## Description

After login, the landing page greets the user by name using the private Greeting API, and
the top bar shows **Profile** and **Logout** instead of **Login**.

## Scope

1. Backend: `GET /backend/v0/greeting` returns `200 {"message": "Hello <name>"}` with the
   name from the verified Auth0 token (`full-name` claim, fallback `sub`; DEC-31). Token
   checks come from FT-9. **Implemented.**
2. Frontend: when signed in, the landing page calls `/greeting` with the access token and
   shows its message instead of the welcome message.
3. Top bar when signed in: **Profile** (to `/#/profile`) and **Logout** (logout from FT-8).
4. On a fresh load, the signed-in view appears without a click when FT-13 restores the
   Auth0 session.
5. If `/greeting` returns 401, the app signs the user out and shows the visitor view.

## Feature acceptance criteria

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

Scenario: Greeting API success body
  Given a valid Auth0 access token for "Test Student"
  When a client calls GET /backend/v0/greeting with it
  Then the response is 200 with {"message": "Hello Test Student"}

Scenario: Rejected token
  Given my access token is rejected by the backend
  When the landing page calls /greeting
  Then I am shown the visitor view with the welcome message
```

## Candidate stories

- Greeting API success response.
- Landing page shows greeting when signed in.
- Signed-in top bar with Profile and Logout.

## Tasks

The backend part (scope 1) is implemented and tested (TC-GREET-01 to 10), so both tasks are
about the frontend.

| ID | Task | Depends on | Estimate | Status |
| --- | --- | --- | --- | --- |
| [TK-62](FT-12-tasks/TK-62-signed-in-landing-page.md) | Signed-in landing page: greeting and Profile button | TK-58, TK-60 | M | In progress |
| [TK-63](FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) | E2E tests: signed-in landing page | TK-61, TK-62 | M | In progress |

Test design: [docs/test/FT-12](../../test/FT-12/test-design.md).

## Test focus

- State transition of the top bar (visitor ↔ signed in).
- API contract for the 200 body; E2E full flow login → greeting → profile → logout.

## Dependencies

- FT-4, FT-5 (landing page), FT-8 (login, logout), FT-13 (silent login), FT-9 (token verification), FT-3 (name
  claim).
