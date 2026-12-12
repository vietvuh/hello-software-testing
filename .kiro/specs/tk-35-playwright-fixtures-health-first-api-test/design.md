# Design Document

## Overview

TK-35 adds the first automated functional test to the Playwright project scaffolded by TK-33. It adds four source files and updates three documents: `BaseClient`, `HealthClient`, the API fixture with `publicApi` and `healthClient`, and `health.spec.ts` with one test, `TC-HEALTH-04 health check returns 200 UP @api`. The target code is already sketched in `playwright/design/design.md` ("src/api/clients/", "src/fixtures/api.fixture.ts", "Functional, public"), so this design lists the files, the decisions the documents leave open, and how each requirement is verified.

The expected result comes from the spec, not from the running backend: status `200`, `Content-Type` containing `application/json`, body exactly `{"status":"UP"}`. These values appear in `TC-HEALTH-04`, `.kiro/steering/product.md` ("GET /backend/v0/health") and `backend/api/openapi.yaml`. The task checks that they agree before writing the test (Requirement 6.5).

Scope is `playwright/` and `docs/`. Nothing in `backend/`, `frontend/`, the repository root or `.github/` changes. TK-34 (lint and format) is a parallel spec: this task writes code that passes the lint rules in `tech.md` but adds no lint, Prettier or EditorConfig file.

## Architecture

```mermaid
flowchart LR
    S[tests/api/public/health.spec.ts] -->|imports test, expect| F[src/fixtures/api.fixture.ts]
    F -->|publicApi: baseURL| E[src/config/env.ts apiBaseUrl]
    F -->|healthClient wraps publicApi| H[src/api/clients/health.client.ts]
    H -->|extends| B[src/api/clients/base.client.ts]
    H -->|GET /backend/v0/health| BE[Backend :8000]
    C[playwright.config.ts project api-public] -->|testDir tests/api/public| S
```

Flow of one run of `npm run test:api:public`: Playwright loads the config, selects the project `api-public` (no `dependencies`, so `setup` and the browser are skipped), runs `health.spec.ts`, and the fixture creates a `publicApi` context, builds a `HealthClient` on it, runs the test, and disposes the context.

Fixtures are lazy. The test asks for `healthClient`, which asks for `publicApi`, which reads only `env.apiBaseUrl`. Nothing reads `.auth/tokens.json` or an `AUTH0_*` variable.

## Components and Interfaces

| File | Content | Requirements |
| --- | --- | --- |
| `playwright/src/api/clients/base.client.ts` | `abstract class BaseClient` with `constructor(protected readonly api: APIRequestContext)` | 1.1, 1.5 |
| `playwright/src/api/clients/health.client.ts` | `class HealthClient extends BaseClient` with `get(): Promise<APIResponse>` that calls `this.api.get('/backend/v0/health')`; the only place the path appears | 1.2, 1.3, 1.4, 1.5 |
| `playwright/src/fixtures/api.fixture.ts` | `test = base.extend<{ publicApi; healthClient }>`, `export { expect }` | 2.1 to 2.7 |
| `playwright/tests/api/public/health.spec.ts` | One test with the exact title | 3.1 to 3.8, 4.1, 4.2, 4.5, 5.1 |
| `playwright/src/api/clients/.gitkeep`, `src/fixtures/.gitkeep`, `tests/api/public/.gitkeep` | Removed, because the folders now hold files | 3.7 (layout) |
| `playwright/test-cases/functional/README.md` | Row `TC-HEALTH-04`: status `Automated` | 6.1, 6.3, 6.4 |
| `docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md` | Field `Automated test` names the spec file and the test title | 6.2 |
| `playwright/design/tech.md`, `design.md`, `playwright/README.md` | Remove TK-35 from the "missing" lists; document the built fixture and the run command | 7.1 to 7.3 |
| `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-35-first-api-test.md` and the FT-14 feature file | Verification table, status `Done` | 7.4 |

Source of the code:

```ts
// src/api/clients/base.client.ts
import type { APIRequestContext } from '@playwright/test';

export abstract class BaseClient {
  constructor(protected readonly api: APIRequestContext) {}
}
```

```ts
// src/api/clients/health.client.ts
import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export class HealthClient extends BaseClient {
  get(): Promise<APIResponse> {
    return this.api.get('/backend/v0/health');
  }
}
```

```ts
// src/fixtures/api.fixture.ts
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { HealthClient } from '../api/clients/health.client';
import { env } from '../config/env';

type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
};

export const test = base.extend<TestFixtures>({
  publicApi: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
    await use(context);
    await context.dispose();
  },

  healthClient: async ({ publicApi }, use) => {
    await use(new HealthClient(publicApi));
  },
});

export { expect };
```

```ts
// tests/api/public/health.spec.ts
import { test, expect } from '../../../src/fixtures/api.fixture';

test('TC-HEALTH-04 health check returns 200 UP @api', async ({ healthClient }) => {
  const response = await healthClient.get();

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(await response.json()).toStrictEqual({ status: 'UP' });
});
```

The snippets are the target. If a real run or the lint run shows that one needs a change, the file and `design.md` are corrected together.

## Decisions

### Decision 1: the test uses the `healthClient` fixture, not `publicApi.get`

`playwright/design/design.md` shows the health example calling `publicApi.get('/backend/v0/health')` directly, which would put the path in the spec and leave `HealthClient` unused. The approved requirements (1.4, 2.5, 3.2) route the call through `healthClient`, so the path lives in one place and the first test demonstrates the layout rule "An API path or request shape: a client in `src/api/clients/`". The "Functional, public" example in `design.md` is changed to match.

### Decision 2: `BaseClient` is in scope

`BaseClient` is two lines and gives later clients (`hello`, `greeting`, TK-36 onward) a common constructor. It is built now because `HealthClient` extends it (Requirement 1.1, 1.2). `HelloClient` and `GreetingClient` are not built.

### Decision 3: `publicApi` creates its own context

The fixture uses `playwright.request.newContext({ baseURL: env.apiBaseUrl })`, as in `design.md`, rather than the built-in `request` fixture. The built-in one inherits `extraHTTPHeaders` and `storageState` from the project, so a future change to the config could attach credentials to a "public" context without anyone noticing. A context created in the fixture sends no `Authorization` header by construction (Requirement 2.3), and `env.apiBaseUrl` is the same value the config uses for `api-public`.

### Decision 4: no `accessToken`, `authApi` or `token.store.ts`

`design.md` shows the full fixture with `authApi` and a worker-scoped `accessToken`. Only the public half is built (Requirement 2.7). Importing `token.store.ts` is avoided even for a lazy fixture, so the file has no dependency on code that does not exist yet (Requirement 2.6). When the secured tests arrive, they extend this fixture.

### Decision 5: assertion style

`toStrictEqual({ status: 'UP' })` fails on an extra field or a different value (Requirement 3.5). The header is read with `response.headers()['content-type']`, which Playwright lowercases, and checked with `toContain` because the server may append `; charset=UTF-8`. The three assertions are separate `expect` calls so a failure points to one expectation. `response.json()` returns `Promise<any>`; passing it into `expect(...)` raises no `no-unsafe-*` finding because `expect` is generic. If the type-aware lint run reports one, the value is typed with a small `interface HealthBody { status: string }` rather than disabling the rule.

### Decision 6: connection failure message (Requirement 4.3)

When the backend is down, `APIRequestContext.get` throws an error. Playwright 1.66 (checked on this machine with no backend on port 8000) produces:

```text
apiRequestContext.get: connect ECONNREFUSED ::1:8000
connect ECONNREFUSED 127.0.0.1:8000
Call log:
  - → GET http://localhost:8000/backend/v0/health
```

The message names the host and port and the full request URL in the call log, so the target URL is visible with no custom code. The design therefore adds no reachability check and no `try/catch` (a check belongs to FT-7). The requirement is verified by running the test with the backend stopped and reading the output (check V3), not assumed from this probe. If a Playwright version stops printing the URL, the task adds a minimal wrapper in `HealthClient` or the fixture that names `env.apiBaseUrl` in the error, and records the change.

### Decision 7: lint-clean without lint config

The files are written to pass `npm run lint` under `strictTypeChecked` and the Playwright rules of `tech.md`: every `expect` on a promise-returning matcher is awaited (none is needed here, all three matchers are synchronous), no floating promises, no `page.waitForTimeout`, no unused imports (`noUnusedLocals` is on), explicit return type on `get()`, role-based locators when the E2E suite arrives. The test body has `expect` calls, so the `playwright/expect-expect` rule is satisfied. The task runs `npm run check` when `eslint.config.mjs` and the scripts exist (TK-34 is expected to be merged first). If they are not present on the working branch, the task runs `npm run typecheck` and `prettier`-style formatting by hand (single quotes, trailing commas, 100 columns, 2 spaces), and says in the TK_35_Document that lint ran later. A probe on this branch showed `BaseClient` passes `eslint` (no `no-extraneous-class` finding). No lint, Prettier or `.editorconfig` file is created or changed (Requirement 7.5).

### Decision 8: documentation changes

`design.md` currently says "Still missing: the clients, fixtures and first test (TK-35), `token.store.ts`, ..." and shows the full fixture. After TK-35 it says the health client, `BaseClient`, `publicApi` and `healthClient` exist, and keeps `authApi`, `accessToken`, `greetingClient`, `token.store.ts`, `hello.client.ts` as later work. The project layout tree stays the target tree; a note marks which files exist. `tech.md` loses its first "missing" bullet. The README gains the command `npm run test:api:public` and the statement that no `.env` file is needed.

## Data Models

| Name | Shape | Source |
| --- | --- | --- |
| Health response | Status `200`, header `Content-Type` containing `application/json`, body `{"status":"UP"}` with no other field | `TC-HEALTH-04`, `product.md`, `openapi.yaml` |
| `publicApi` | `APIRequestContext` with `baseURL = env.apiBaseUrl` (default `http://localhost:8000`) and no extra headers | Requirement 2 |
| Test title | `TC-HEALTH-04 health check returns 200 UP @api` | Requirement 3.1 |
| Mapping row | Case, behaviour, priority, spec file `tests/api/public/health.spec.ts`, task TK-35, status `Automated` | `playwright/test-cases/functional/README.md` |
| Verification record | Table in the TK_35_Document: scenario, command, expected, observed, result | Requirement 7.4 |

## Error Handling

| Situation | Where it shows | Behaviour |
| --- | --- | --- |
| Backend not running | Test failure, `npm run test:api:public` exits non-zero | `ECONNREFUSED` plus the call log with the request URL (Decision 6) |
| Backend returns another status | `expect(response.status()).toBe(200)` | Failure shows expected 200 and the received value |
| Wrong header or extra body field | `toContain` or `toStrictEqual` | Failure shows the received value |
| `API_BASE_URL` set | `env.apiBaseUrl` | The request goes to that URL (Requirement 4.4) |
| Case file and contract disagree | Before writing the test | Stop, add an open question to `docs/test/FT-1/test-design.md`, mark the case `Blocked` (Requirement 6.5) |

The fixture adds no retry, timeout or error wrapping.

## Testing Strategy

Property-based testing does not apply. The behaviour under test is one fixed HTTP contract, and the code added is a thin client, a fixture and one example test. There is no input space to generate. The checks below are run once during the task. The product code is the test itself, so the checks prove that it passes for the right reason and fails when it should.

| Check | How | Requirements |
| --- | --- | --- |
| V1 Contract agreement | Read `TC-HEALTH-04`, `product.md` and `backend/api/openapi.yaml`; confirm status, header and body match before writing the spec | 3.6, 6.5 |
| V2 Passes against the backend | Start the backend (`cd backend && go run ./cmd/backend`, or `docker compose up backend`); `cd playwright && npm run test:api:public` reports 1 passed; `npx playwright test --project=api-public -g TC-HEALTH-04` runs exactly one test | 3.2 to 3.5, 4.1, 4.2 |
| V3 Backend not running | Stop the backend; `npm run test:api:public` fails; the output contains `ECONNREFUSED` and `http://localhost:8000/backend/v0/health`; exit code is non-zero | 4.3 |
| V4 Other target | Run with `API_BASE_URL=http://localhost:9999` (nothing listening); the error names `http://localhost:9999/backend/v0/health` | 4.4 |
| V5 No credentials, no browser | Run V2 with no `.env` and with `AUTH0_*` unset (`env -u` or a clean shell); passes; the output lists no `setup` test and no browser launch; `playwright.config.ts` still has no `dependencies` on `api-public` | 5.1 to 5.3 |
| V6 List | `npx playwright test --list` shows the one test under `[api-public]` and nothing under another project | 4.5, 3.7 |
| V7 Test fails for a wrong contract | Temporarily change the expected body to `{ status: 'UP', extra: 1 }` and the status to `201` one at a time; each run fails; restore the file; `git diff` shows the spec unchanged afterwards | 3.3, 3.5 |
| V8 Path appears once | `grep -rn "/backend/v0/health" playwright/src playwright/tests` returns only `health.client.ts` | 1.4 |
| V9 Fixture content | Read `api.fixture.ts`: exports `test` and `expect`, `publicApi` and `healthClient` only, no `token.store` import, no `authApi` or `accessToken`, `dispose()` after `use` | 2.1 to 2.7 |
| V10 Spec content | Read `health.spec.ts`: one `test`, exact title, no `waitForTimeout`, no locator | 3.1, 3.7, 3.8 |
| V11 Type check and lint | `npm run typecheck` exits 0; `npm run check` exits 0 when TK-34 is in place; no new lint config file in `git status` | 1.5, 7.5 |
| V12 Traceability | Mapping row `Automated` with the spec path; `TC-HEALTH-05` and `TC-HEALTH-06` still `Not yet`; case file field updated; one row per case in `docs/test/*/test-cases/` | 6.1 to 6.4 |
| V13 Scope | `git status` shows changes only under `playwright/` and `docs/` and no temporary file | 7.5 |

Checks V2 to V5 need a running backend or a deliberately absent one. They are run by the task agent in a terminal; the backend is started in the background and stopped afterwards.

## Risks

| Risk | Handling |
| --- | --- |
| Backend not buildable or Go missing on the machine | Use `docker compose up --build backend`; if neither works, record V2 as not run and say so in the TK_35_Document instead of marking `Done` |
| Backend `/health` differs from the case file | Requirement 6.5: stop, record an open question, mark `Blocked` |
| `localhost` resolves to `::1` first and the backend listens on IPv4 only | Playwright tries both addresses (the probe shows both attempts); no change needed |
| TK-34 not merged on the branch, so no lint scripts | Decision 7: type check and manual formatting now, `npm run check` after TK-34; record which |
| Lint finds a `no-unsafe-*` issue on `response.json()` | Decision 5: type the body, never disable the rule globally |
| `design.md` example and the real fixture drift | Task 6 updates the example in the same change |
| Machine runs Node 22 instead of 26 | Record the Node and npm versions used in the TK_35_Document, as in TK-33 |
