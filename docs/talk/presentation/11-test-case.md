# Writing a test case, bottom-up from the AC

[TC-GREET-02](../../test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md):
a request without a token is rejected

| Field | Value |
| --- | --- |
| Links | FT-9, TK-56, AC "Missing token" |
| Type / Priority | Negative / High |
| Preconditions | Backend running on `http://localhost:8000` |
| Test data | `GET /backend/v0/greeting`, no `Authorization` header |
| Steps | Send the request |
| Expected | `401`, JSON, exactly `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}` |
| Automated test | `playwright/tests/api/public/greeting-auth.spec.ts` |

A good test case has: ID, link to ticket and AC, preconditions and data, steps, expected
result, priority. Someone else can run it without asking you.

---

[← Previous](10-design-techniques.md) · [Agenda](AGENDA.md) · [Next →](12-execution-and-patterns.md) · 11/19
