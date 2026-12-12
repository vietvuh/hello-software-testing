# TC-HELLO-08 The frontend origin can read the welcome message

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Task / AC | [TK-52](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md), "Browser call from the frontend origin" |
| Related tasks | [TK-53](../../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/public/hello.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** rows: `Origin: http://localhost:5173`; `Origin: http://evil.example`.
- **Steps:** send `GET /backend/v0/hello` with the row.
- **Expected result:** status `200` with the welcome body both times. Allowed origin: `Access-Control-Allow-Origin: http://localhost:5173`. Other origin: no `Access-Control-Allow-Origin`. Never `Access-Control-Allow-Credentials`.

Design: [test-design.md](../test-design.md).
