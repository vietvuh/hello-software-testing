# TC-HEALTH-05 Health check needs no credentials

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), "Health check" (public operation in the spec) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/health.spec.ts`, test title `TC-HEALTH-05 health check needs no credentials: <row> @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/health` with each `Authorization` value: none,
  `Bearer abc`, `Bearer ` (empty), `Basic dXNlcjpwYXNz`.
- **Steps:** send one request per value.
- **Expected result:** status `200` and body `{"status":"UP"}` every time; never `401`.

Design: [test-design.md](../test-design.md).
