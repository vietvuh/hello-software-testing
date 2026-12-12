# TC-HELLO-06 Unsupported methods on /hello return 404

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Unsupported method" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** rows: `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` on `/backend/v0/hello`.
- **Steps:** send each request.
- **Expected result:** status `404`, `Content-Type` contains `application/json`, body exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`; no `Allow` header. For `HEAD`: status `404`, the same content type and an empty body.

Design: [test-design.md](../test-design.md).
