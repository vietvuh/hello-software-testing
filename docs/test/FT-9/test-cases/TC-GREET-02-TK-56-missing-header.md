# TC-GREET-02 A request without a token is rejected

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Missing token" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/greeting`, no `Authorization` header.
- **Steps:** send the request.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}`.

Design: [test-design.md](../test-design.md).
