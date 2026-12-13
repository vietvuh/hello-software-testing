# TC-SILENT-09 The check is not repeated after Auth0 said there is no session

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Auth0 session expired" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** as in TC-SILENT-04, row `/`.

**Steps:**

1. Run TC-SILENT-04.
2. Reload the page.

**Expected result:** the reload sends no request to the Auth0 domain; the visitor view is shown.

Design: [test-design.md](../test-design.md).
