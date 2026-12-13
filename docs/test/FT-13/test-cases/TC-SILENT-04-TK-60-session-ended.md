# TC-SILENT-04 An ended Auth0 session leaves a visitor, without an error

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Auth0 session expired" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the hint cookie `auth0.<clientId>.is.authenticated=true` is set for the app origin; the Auth0 stub answers `error=login_required` to the hidden request and to the full-page one. Rows: `/`, `/#/login`.

**Steps:**

1. Open the page of the row.
2. Wait until the top bar shows **Login**.

**Expected result:** the browser is on the page of the row; no alert; the landing page shows the welcome message, the login page its **Login** button; the address has no `error` or `state`; the hint cookie is gone.

Design: [test-design.md](../test-design.md).
