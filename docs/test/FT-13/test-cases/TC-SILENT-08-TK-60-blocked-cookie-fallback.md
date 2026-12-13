# TC-SILENT-08 A full-page check restores the session when the hidden one cannot

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Third-party cookies are blocked" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the hint cookie `auth0.<clientId>.is.authenticated=true` is set for the app origin; the hidden request is answered `error=login_required` (what a browser that blocks the Auth0 cookie gets); the full-page request is answered with a `code`. Rows: `/`, `/#/login`.

**Steps:**

1. Open the page of the row.

**Expected result:** one full-page `/authorize` request with `prompt=none` is sent; the app ends on `/` signed in (**Logout**), with no click and no alert.

Design: [test-design.md](../test-design.md).
