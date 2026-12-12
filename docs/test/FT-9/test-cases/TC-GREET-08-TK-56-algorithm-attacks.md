# TC-GREET-08 Unsigned and HMAC tokens are rejected

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (signed by another key) |
| Related tasks | [TK-57](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** JWTs with plausible claims: rows `alg: none` with an empty signature; `alg: HS256` signed with any secret.
- **Steps:** send `GET /backend/v0/greeting` with each token.
- **Expected result:** status `401`; `Content-Type` contains `application/json`; the body is exactly `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.

Design: [test-design.md](../test-design.md).
