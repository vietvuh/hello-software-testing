# TC-CORS-04 Responses to another origin or no origin carry no CORS header

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Preflight from another origin"; [product.md](../../../../.kiro/steering/product.md) "CORS" |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/cors.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/health` twice: with `Origin: http://evil.example`, and with no `Origin`.
- **Steps:** send each request.
- **Expected result:** status `200` and body `{"status":"UP"}`; no `Access-Control-Allow-Origin`.

Design: [test-design.md](../test-design.md).
