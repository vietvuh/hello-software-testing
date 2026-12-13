# TC-LOGIN-11 No token is stored in the browser

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Tokens are not persisted in the browser" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser is new (no cookies).

**Test data:** the access, ID and refresh token values read from the `/oauth/token` response.

**Steps:**

1. Log in as in TC-LOGIN-09.
2. Read `localStorage`, `sessionStorage`, every IndexedDB database and the cookies of the app's origin.

**Expected result:** none of them holds any of the three token values, a JWT (three base64url parts) or a key named `access_token`, `id_token` or `refresh_token`. The SDK hint cookie `auth0.<clientId>.is.authenticated` is allowed: it holds no token.

Design: [test-design.md](../test-design.md).
