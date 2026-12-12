# TC-HELLO-09 Near misses of /hello return 404

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Unsupported method" and product.md "Not found" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Boundary |
| Priority | Low |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** rows: `/backend/v0/hello/`, `/backend/v0/Hello`, `/backend/v0/helloo`, `/backend/v1/hello`.
- **Steps:** send `GET` to the path of the row.
- **Expected result:** status `404`, `Content-Type` contains `application/json`, body exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.

Design: [test-design.md](../test-design.md).
