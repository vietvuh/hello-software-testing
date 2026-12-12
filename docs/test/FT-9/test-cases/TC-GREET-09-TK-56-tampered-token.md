# TC-GREET-09 A changed real token is rejected

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (signed by another key) |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/secured/greeting.spec.ts` (`@api`) |

- **Preconditions:** the backend is configured for the test tenant (`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`); the test user (TK-28) has logged in through Auth0 in the `setup` project (DEC-30).
- **Test data:** the captured access token. Rows: `sub` changed in the payload; `exp` moved one day ahead; one character in the middle of the signature changed. (The last character is avoided: changing it may not change the signature bytes.)
- **Steps:** send `GET /backend/v0/greeting` with each changed token.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.

Design: [test-design.md](../test-design.md).
