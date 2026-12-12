# TC-HELLO-05 Credentials and extra input do not change the answer

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Public endpoint" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** rows: header `Authorization: Bearer abc`; header `Authorization: Basic dXNlcjpwYXNz`; query `?name=Eve`; header `Accept: application/xml`.
- **Steps:** send `GET /backend/v0/hello` without extra input, then with the row.
- **Expected result:** both answers are `200` with `Content-Type` `application/json` and the same body.

Design: [test-design.md](../test-design.md).
