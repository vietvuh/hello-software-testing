# TC-SILENT-02 The landing page signs a returning user in

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Landing page restores the session" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the hint cookie `auth0.<clientId>.is.authenticated=true` is set for the app origin; the Auth0 stub answers the hidden request with a `code`, and `/oauth/token` with tokens.

**Steps:**

1. Open `/`.

**Expected result:** the top bar shows **Logout** and no **Login** with no click; the address has no `code` or `state`; the hidden `/authorize` request has `prompt=none`, `response_mode=web_message`, `response_type=code` and an S256 `code_challenge`.

Design: [test-design.md](../test-design.md).
