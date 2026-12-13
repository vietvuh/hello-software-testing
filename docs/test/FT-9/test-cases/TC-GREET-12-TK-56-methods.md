# TC-GREET-12 Other methods on /greeting are not found, with or without a token

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), product.md "Not found" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** methods `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`; each without a token and with `Authorization: Bearer not-a-jwt`.
- **Steps:** send each method to `/backend/v0/greeting`.
- **Expected result:** `OPTIONS`: status `204`, empty body. All others: status `404`, never `401`, with `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}` (empty body for `HEAD`).

Design: [test-design.md](../test-design.md).
