# TC-GREET-05 A scheme other than Bearer is rejected

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (Basic scheme) |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** rows for `Authorization`: `Basic dXNlcjpwYXNz`; `Token abc.def.ghi`; `abc.def.ghi` (no scheme); `Bearerabc.def.ghi` (no space).
- **Steps:** send `GET /backend/v0/greeting` with each row.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.

Design: [test-design.md](../test-design.md).
