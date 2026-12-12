# TC-LAND-06 The page calls the configured backend without credentials

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Configured backend URL" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | Security |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** config with `backendUrl` `http://a.test:8000`; the stub on that host answers `200` `{"message": "Welcome to Hello Testing"}`.

**Steps:**

1. Record requests to `a.test`.
2. Open `/` and wait for the heading.

**Expected result:** exactly one request: `GET http://a.test:8000/backend/v0/hello`, with no `Authorization` header.

Design: [test-design.md](../test-design.md).
