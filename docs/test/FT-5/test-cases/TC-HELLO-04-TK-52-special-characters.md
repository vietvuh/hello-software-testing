# TC-HELLO-04 Special characters in the name are returned unchanged

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Name with special characters" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Boundary |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** a backend started with the `APP_NAME` of the row (a second backend on a free port).
- **Test data:** `APP_NAME` set to `Tom & "Jerry" <QA> Việt 测试`; `GET /backend/v0/hello`.
- **Steps:** start the backend with the value; send the request; parse the JSON body.
- **Expected result:** status `200`; the parsed `message` is exactly `Welcome to Tom & "Jerry" <QA> Việt 测试`. How the JSON escapes the characters is not checked.

Design: [test-design.md](../test-design.md).
