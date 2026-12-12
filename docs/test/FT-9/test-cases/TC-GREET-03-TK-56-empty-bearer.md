# TC-GREET-03 An empty bearer counts as a missing token

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Empty bearer" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Boundary |
| Priority | High |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** rows: `Authorization: Bearer ` (trailing space); `Authorization: Bearer`. HTTP trims trailing spaces, so the backend sees both as the bare scheme.
- **Steps:** send `GET /backend/v0/greeting` with each row.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}`.

Design: [test-design.md](../test-design.md).
