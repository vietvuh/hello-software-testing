# TC-HELLO-02 The message uses the configured name

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Welcome message uses the configured name" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** a backend started with the `APP_NAME` of the row (a second backend on a free port).
- **Test data:** `APP_NAME="Hello Testing"`; `GET /backend/v0/hello`.
- **Steps:** start the backend with the value; send the request.
- **Expected result:** status `200`; `Content-Type` contains `application/json`; body exactly `{"message":"Welcome to Hello Testing"}`.

Design: [test-design.md](../test-design.md).
