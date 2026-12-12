# TC-CONFIG-04 The config.json really served is valid and starts the app

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Valid config" |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/config.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173` with its own `public/config.json` (no stub), created from `public/config.json.tmp` if it does not exist.

**Test data:** the file served by the frontend.

**Steps:**

1. Open `/` and capture the response of `GET /config.json`.
2. Read its body.

**Expected result:** status `200`; the body is JSON with `backendUrl` (an `http` or `https` URL) and non-empty `idp.auth0.domain`, `clientId`, `audience`, `redirectUri` and `scope`; the welcome message of the stubbed `/hello` is visible.

Design: [test-design.md](../test-design.md).
