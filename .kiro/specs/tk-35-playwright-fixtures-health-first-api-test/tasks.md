# Implementation Plan: TK-35 Playwright fixtures and first API test

## Overview

Check that the case file and the API contract agree, then build the clients, the `publicApi` and `healthClient` fixtures and the single health test, verify the test against a running backend and against a stopped one, and update the mapping, the case file, the design documents and the backlog. Work stays in `playwright/` and `docs/`. The code is written to pass the lint rules in `tech.md`, but no lint, Prettier or EditorConfig file is added or changed (TK-34 owns them). The design has no Correctness Properties section, so there are no property test tasks; the test written here is the deliverable, and the verification group proves it.

## Tasks

- [x] 1. Confirm the contract before writing the test
  - [x] 1.1 Compare `TC-HEALTH-04` with the API contract
    - Read `docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md`, `.kiro/steering/product.md` ("GET /backend/v0/health") and `backend/api/openapi.yaml`
    - Confirm status `200`, `Content-Type` containing `application/json` and body exactly `{"status":"UP"}` agree
    - If they differ, stop: add an open question to `docs/test/FT-1/test-design.md`, mark the case `Blocked` and ask the user
    - _Requirements: 3.6, 6.5_

- [x] 2. Build the API clients
  - [x] 2.1 Create `playwright/src/api/clients/base.client.ts`
    - `abstract class BaseClient` with `constructor(protected readonly api: APIRequestContext)`, type-only import from `@playwright/test`
    - Remove `playwright/src/api/clients/.gitkeep` once the folder holds files
    - _Requirements: 1.1, 1.5_
  - [x] 2.2 Create `playwright/src/api/clients/health.client.ts`
    - `class HealthClient extends BaseClient` with `get(): Promise<APIResponse>` calling `this.api.get('/backend/v0/health')`
    - This is the only file in `src/` and `tests/` that contains the path
    - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [x] 3. Build the API fixture
  - [x] 3.1 Create `playwright/src/fixtures/api.fixture.ts`
    - Export `test = base.extend<...>` and `expect`
    - `publicApi`: `playwright.request.newContext({ baseURL: env.apiBaseUrl })`, no extra headers, `await context.dispose()` after `use`
    - `healthClient`: `new HealthClient(publicApi)`
    - Import neither `token.store.ts` nor any `env` getter that needs Auth0 settings; add no `authApi`, `accessToken` or `greetingClient`
    - Remove `playwright/src/fixtures/.gitkeep`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 4. Write the health test
  - [x] 4.1 Create `playwright/tests/api/public/health.spec.ts`
    - One test titled exactly `TC-HEALTH-04 health check returns 200 UP @api`, importing `test` and `expect` from `../../../src/fixtures/api.fixture`
    - Call `healthClient.get()`; assert `status()` is `200`, `headers()['content-type']` contains `application/json`, and `await response.json()` is `toStrictEqual({ status: 'UP' })`
    - Use expected values from the case file, no sleep, no locator, no second test
    - If the type-aware lint reports an unsafe `any` on `response.json()`, type the body with a small interface; never disable the rule globally
    - Remove `playwright/tests/api/public/.gitkeep`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 4.5_

- [x] 5. Checkpoint
  - Run `npm run typecheck`; run `npm run check` if TK-34 is in place on the branch (otherwise note it); fix findings in the new files by changing the code; ensure all checks pass, ask the user if questions arise

- [x] 6. Verify the test (design checks V2 to V10)
  - [x] 6.1 Verify "Health test passes" against a running backend (V2, V5, V6)
    - Start the backend in the background (`go run ./cmd/backend` in `backend/`, or `docker compose up --build backend`), with no `.env` in `playwright/` and no `AUTH0_*` variable set
    - `npm run test:api:public` reports 1 passed; `npx playwright test --project=api-public -g TC-HEALTH-04` runs exactly one test
    - The output shows no `setup` test and no browser launch; `npx playwright test --list` shows the test only under `api-public`
    - If the backend cannot be started, record the check as not run and do not mark the task `Done`
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.5, 5.1, 5.2, 5.3_
  - [x] 6.2 Verify "Backend not running" and the other target (V3, V4)
    - Stop the backend; `npm run test:api:public` exits non-zero and its output contains the connection error and `http://localhost:8000/backend/v0/health`
    - Run with `API_BASE_URL=http://localhost:9999`; the error names `http://localhost:9999/backend/v0/health`
    - If the URL is missing from the output, add a minimal wrapper that names `env.apiBaseUrl` in the error, record the change and update `design.md`
    - _Requirements: 4.3, 4.4_
  - [x] 6.3 Verify the test can fail (V7)
    - With the backend running, change the expected status to `201`, then the expected body to `{ status: 'UP', extra: 1 }`, one at a time; each run fails
    - Restore the spec and confirm with `git diff` that it matches the intended content, then run it once more to see it pass
    - _Requirements: 3.3, 3.5_
  - [x] 6.4 Verify the code content (V8, V9, V10, V13)
    - `grep -rn "/backend/v0/health" playwright/src playwright/tests` returns only `health.client.ts`
    - Read `api.fixture.ts` and `health.spec.ts` against Requirements 2 and 3: exports, no `token.store` import, no secured fixture, `dispose()`, one test, exact title
    - `git status` shows changes only under `playwright/` and `docs/`, no temporary file, no new ESLint, Prettier or `.editorconfig` file
    - _Requirements: 1.4, 2.1, 2.6, 2.7, 3.1, 3.7, 3.8, 5.3, 7.5_

- [x] 7. Checkpoint
  - Ensure all checks in task 6 pass, ask the user if questions arise

- [x] 8. Update traceability, documents and the backlog
  - [x] 8.1 Update the mapping and the case file
    - `playwright/test-cases/functional/README.md`: set the `TC-HEALTH-04` row to `Automated`; leave `TC-HEALTH-05` and `TC-HEALTH-06` as `Not yet`; keep one row per case
    - `docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md`: set the `Automated test` field to `playwright/tests/api/public/health.spec.ts` and the test title, replacing "Not yet"
    - Create no new case file
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  - [x] 8.2 Update `playwright/design/tech.md`, `design.md` and `playwright/README.md`
    - `tech.md`: remove the health client, fixtures and first test from the "Still missing" list; keep the setup spec and secured tests
    - `design.md`: update the opening note (built: `BaseClient`, `HealthClient`, `publicApi`, `healthClient`, `health.spec.ts`; still missing: `token.store.ts`, Page Objects, `setup` spec, secured tests, secured fixtures); mark `authApi`, `accessToken` and `greetingClient` as later work in the fixture section; change the "Functional, public" example to use `healthClient`
    - README: how to run the first test with `npm run test:api:public`, and that no `.env` file is needed
    - _Requirements: 7.1, 7.2, 7.3_
  - [x] 8.3 Update the TK_35_Document and the FT-14 feature file
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-35-first-api-test.md` add a `## Verification` table with one row per scenario: "Health test passes", "Backend not running", "No credentials needed", each with command, observed result and Node and npm versions
    - Set status `Done` in the task file and in the TK-35 row of the FT-14 feature file; leave "merged through a PR with green CI" unticked until the PR merges
    - _Requirements: 7.4_

- [x] 9. Final check
  - Run `npm run typecheck` and `npm run check` (if TK-34 is in place) one last time; run `git status` and confirm changes are only under `playwright/` and `docs/` with no temporary file or secret; confirm the backend started for verification is stopped
  - _Requirements: 1.5, 5.3, 7.5_

## Notes

- No tasks are marked optional: the test and its verification are the deliverable.
- The design has no Correctness Properties section, so there are no property test tasks.
- Do not start TK-34 (lint config), TK-36 (`TC-HEALTH-05`, `TC-HEALTH-06`), the not-found, CORS, hello or greeting tests, `token.store.ts` or the `setup` spec here.
- Use `npx playwright test` without `--watch` or UI mode; start the backend as a background process and stop it when the checks end.
- The development machine may run an older Node than 26; record the version used.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["5"] },
    { "id": 6, "tasks": ["6.1"] },
    { "id": 7, "tasks": ["6.2"] },
    { "id": 8, "tasks": ["6.3"] },
    { "id": 9, "tasks": ["6.4"] },
    { "id": 10, "tasks": ["7"] },
    { "id": 11, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 12, "tasks": ["9"] }
  ]
}
```
