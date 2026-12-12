# TC-HELLO-03 A missing or blank name gives the default name

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Name is not set" (DEC-27) |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Boundary |
| Priority | High |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** a backend started with the `APP_NAME` of the row (a second backend on a free port).
- **Test data:** rows: `APP_NAME` not set; `APP_NAME=""`; `APP_NAME="   "` (spaces only).
- **Steps:** start the backend with the row; send `GET /backend/v0/hello`.
- **Expected result:** the backend starts; status `200`; body exactly `{"message":"Welcome to Hello Software Testing"}`.

Design: [test-design.md](../test-design.md).
