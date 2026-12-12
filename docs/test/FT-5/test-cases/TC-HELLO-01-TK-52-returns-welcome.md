# TC-HELLO-01 The welcome endpoint returns a welcome message

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Welcome message uses the configured name" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/hello`, no extra header.
- **Steps:** send the request.
- **Expected result:** status `200`; `Content-Type` contains `application/json`; the body has exactly one field, `message`, a string that starts with `Welcome to ` followed by a non-blank name. The name itself is checked by TC-HELLO-02 and 03, because it depends on the running configuration.

Design: [test-design.md](../test-design.md).
