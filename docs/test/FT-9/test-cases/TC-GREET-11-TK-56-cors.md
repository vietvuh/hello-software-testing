# TC-GREET-11 The frontend origin can call the private endpoint and read a 401

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Missing token"; product.md "CORS" |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `Origin: http://localhost:5173`. Rows: preflight (`OPTIONS`, `Access-Control-Request-Method: GET`, `Access-Control-Request-Headers: authorization`, no token); `GET` without a token; `GET` with `Authorization: Bearer not-a-jwt`.
- **Steps:** send each row to `/backend/v0/greeting`.
- **Expected result:** preflight: status `204`, `Access-Control-Allow-Headers` includes `Authorization`. Both `GET` rows: status `401` with the matching error body. All three: `Access-Control-Allow-Origin: http://localhost:5173`, never `Access-Control-Allow-Credentials`.

Design: [test-design.md](../test-design.md).
