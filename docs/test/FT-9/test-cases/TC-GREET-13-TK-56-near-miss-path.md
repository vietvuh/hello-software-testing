# TC-GREET-13 Near misses of /greeting are not found

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), product.md "Not found" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET` on `/backend/v0/greeting/`, `/backend/v0/Greeting`, `/backend/v0/greetings`, `/backend/v1/greeting`, without a token.
- **Steps:** send each request.
- **Expected result:** status `404` with `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`, never `401`.

Design: [test-design.md](../test-design.md).
