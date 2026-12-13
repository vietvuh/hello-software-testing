# TC-GREET-01 A valid Auth0 access token is accepted

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Valid Auth0 token" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/secured/greeting.spec.ts` (`@api`) |

- **Preconditions:** the backend is configured for the test tenant (`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`); the test user (TK-28) has logged in through Auth0 in the `setup` project (DEC-30).
- **Test data:** the access token captured at login; `GET /backend/v0/greeting`.
- **Steps:** send the request with `Authorization: Bearer <access token>`.
- **Expected result:** status `200`; `Content-Type` contains `application/json`; the body is `{"message": "Hello <name>"}`, where `<name>` is the token's `full-name` claim, or `sub` when the claim is absent or empty (DEC-31).

Design: [test-design.md](../test-design.md).
