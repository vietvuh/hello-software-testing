# TC-LOGIN-10 The code is exchanged with PKCE and no secret, for an API token

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Successful login" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser is new (no cookies).

**Test data:** the test user.

**Steps:**

1. Log in as in TC-LOGIN-09, recording the `/authorize` request and the `/oauth/token` request and response.

**Expected result:** the token request has `grant_type=authorization_code`, the `client_id`, a `code_verifier` whose S256 hash equals the `code_challenge` of the `/authorize` request, and no `client_secret`; the response holds an ID token, a refresh token and a JWT access token whose `aud` contains the configured audience. Do not print token values in assertions.

Design: [test-design.md](../test-design.md).
