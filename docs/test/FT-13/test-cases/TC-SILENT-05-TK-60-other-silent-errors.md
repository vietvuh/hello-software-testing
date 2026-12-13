# TC-SILENT-05 Consent or interaction needed leaves a visitor

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Silent login needs the user" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the hint cookie `auth0.<clientId>.is.authenticated=true` is set for the app origin; the hidden request is answered with the error of the row. Rows: `consent_required`, `interaction_required`.

**Steps:**

1. Open `/`.

**Expected result:** the top bar shows **Login**; no alert; no full-page request to `/authorize`; the hint cookie is still there.

Design: [test-design.md](../test-design.md).
