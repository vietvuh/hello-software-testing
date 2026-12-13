# TC-GREET-10 An ID token is not accepted as an access token

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (another audience) |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/secured/greeting.spec.ts` (`@api`) |

- **Preconditions:** the backend is configured for the test tenant (`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`); the test user (TK-28) has logged in through Auth0 in the `setup` project (DEC-30). The setup also keeps the ID token.
- **Test data:** the ID token of the same login: signed by our tenant and not expired, but its `aud` is the SPA client ID, not the API.
- **Steps:** send `GET /backend/v0/greeting` with `Authorization: Bearer <ID token>`.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.

Design: [test-design.md](../test-design.md).
