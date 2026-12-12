# TC-HELLO-07 OPTIONS on /hello returns 204

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Unsupported method" (exception, DEC-21) |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `OPTIONS /backend/v0/hello` twice: with no extra header, and as a CORS preflight (`Origin: http://localhost:5173`, `Access-Control-Request-Method: GET`).
- **Steps:** send each request.
- **Expected result:** status `204` and an empty body both times.

Design: [test-design.md](../test-design.md).
