# TC-SILENT-06 A loading state is shown while the attempt runs

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Loading while the attempt runs" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the hint cookie `auth0.<clientId>.is.authenticated=true` is set for the app origin; the stub holds the hidden request, then answers as in TC-SILENT-02. Rows: `/`, `/#/login`.

**Steps:**

1. Open the page of the row.
2. Check the page while the request is held.
3. Release the request.

**Expected result:** while held: a loading indicator (role `status`) in `main`, and neither **Login** nor **Logout** anywhere. After release: signed in on `/`.

Design: [test-design.md](../test-design.md).
