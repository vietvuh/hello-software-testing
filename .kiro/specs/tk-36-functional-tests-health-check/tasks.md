# Implementation Plan: TK-36 Functional tests for the health check

## Overview

Check that the case files and the API contract agree, extend `HealthClient.get` with optional request options, add the `TC-HEALTH-05` and `TC-HEALTH-06` data-row tests to `health.spec.ts`, verify them against a running and a stopped backend, and update the mapping, case files, design documents and backlog. Work stays in `playwright/` and `docs/`. The design has no Correctness Properties section, so there are no property test tasks; the tests written here are the deliverable, and the verification group proves them.

## Tasks

- [x] 1. Confirm the contract before writing tests
  - [x] 1.1 Compare `TC-HEALTH-05` and `TC-HEALTH-06` with the API contract
    - Read both case files, `.kiro/steering/product.md` ("GET /backend/v0/health") and `backend/api/openapi.yaml`
    - Confirm status `200`, `Content-Type` containing `application/json` and body exactly `{"status":"UP"}` agree for every data row
    - If they differ, stop: add an open question to `docs/test/FT-1/test-design.md`, mark the case `Blocked` in the mapping and ask the user
    - _Requirements: 2.6, 3.7, 6.5_

- [x] 2. Extend the health client
  - [x] 2.1 Add optional request options to `playwright/src/api/clients/health.client.ts`
    - Export `HealthRequestOptions` with optional `headers` and `params` (`Record<string, string>`)
    - Change `get` to `get(options?: HealthRequestOptions)` and pass `options` to `this.api.get('/backend/v0/health', options)`
    - Keep the path only in this file; do not touch `api.fixture.ts`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 3. Add the health tests
  - [x] 3.1 Add the `TC-HEALTH-05` tests to `playwright/tests/api/public/health.spec.ts`
    - Declare `credentialRows` with the four rows from Case_File_05: no header, `Bearer abc`, `Bearer ` (empty), `Basic dXNlcjpwYXNz`
    - In `test.describe`, loop over the rows; each test is titled `TC-HEALTH-05 health check needs no credentials: <label> @api`
    - Send the row's headers per request through `healthClient.get({ headers })`; assert status `200` and `toStrictEqual({ status: 'UP' })`
    - Leave the `TC-HEALTH-04` test unchanged
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 4.1, 4.2, 4.3, 4.4_
  - [x] 3.2 Add the `TC-HEALTH-06` tests to the same spec
    - Declare `inputRows` with the two rows from Case_File_06: query `verbose=1`, and header `Accept: application/xml`
    - In `test.describe`, loop over the rows; each test is titled `TC-HEALTH-06 health check ignores extra client input: <label> @api`
    - Assert status `200`, `Content-Type` containing `application/json` and `toStrictEqual({ status: 'UP' })`
    - If the type-aware lint reports an unsafe `any` on `response.json()`, type the body with the `HealthBody` interface; never disable the rule globally
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.2, 4.3, 4.4, 4.5_

- [x] 4. Checkpoint
  - Run `npm run typecheck` and `npm run check` in `playwright/`; fix findings by changing the code; ensure all checks pass, ask the user if questions arise
  - _Requirements: 1.4, 7.5_

- [x] 5. Verify the tests (design checks V2 to V9)
  - [x] 5.1 Verify "The cases pass against the backend" (V2, V3, V4)
    - Start the backend in the background (`go run ./cmd/backend` in `backend/`), with no `.env` in `playwright/` and no `AUTH0_*` variable set (move an existing `playwright/.env` aside and restore it afterwards)
    - `npx playwright test --list --project=api-public -g TC-HEALTH` lists seven tests, all under `api-public`
    - `npm run test:api:public` reports seven passed; the output shows no `setup` test and no browser launch
    - If the backend cannot be started, record the check as not run and do not mark the task `Done`
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 5.2 Verify the credential and input rows are sent as written (V7)
    - Confirm the four `Authorization` values and the two extra inputs reach the backend as in the case files, using a throwaway local listener on another port with `API_BASE_URL`, then remove it
    - If the empty `Bearer ` value cannot be sent as written, record the limitation in Case_File_05 and the test, and ask the user
    - _Requirements: 2.3, 2.7, 3.3, 6.6_
  - [x] 5.3 Verify the tests can fail (V6)
    - With the backend running, change one expectation at a time (status `201`; body with an extra field; wrong `Content-Type`); each run fails for the right test
    - Restore the spec, confirm with `git diff` that it matches the intended content, and run it once more to see seven pass
    - _Requirements: 2.4, 2.5, 3.4, 3.5, 3.6_
  - [x] 5.4 Verify "Backend not running" (V5)
    - Stop the backend; `npm run test:api:public` exits non-zero and its output contains the connection error and `http://localhost:8000/backend/v0/health`
    - _Requirements: 5.5_
  - [x] 5.5 Verify the code content and scope (V8, V9)
    - `grep -rn "/backend/v0/health" playwright/src playwright/tests` returns only `health.client.ts`
    - Read `health.spec.ts` against Requirements 2 to 4: titles, loops, no sleep, no locator, no token
    - `git status` shows changes only under `playwright/` and `docs/`, no temporary file, no ESLint, Prettier or `.editorconfig` change
    - _Requirements: 1.3, 4.3, 4.4, 7.4_

- [x] 6. Checkpoint
  - Ensure all checks in task 5 pass and the backend started for verification is stopped, ask the user if questions arise

- [x] 7. Update traceability, documents and the backlog
  - [x] 7.1 Update the mapping and the case files
    - `playwright/test-cases/functional/README.md`: set the `TC-HEALTH-05` and `TC-HEALTH-06` rows to `Automated`; keep `TC-HEALTH-04` `Automated` and one row per case
    - `TC-HEALTH-05` and `TC-HEALTH-06` case files: set the `Automated test` field to `playwright/tests/api/public/health.spec.ts` and the title prefix, replacing "Not yet (Playwright `@api`)"
    - Create no new case file
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  - [x] 7.2 Update `playwright/design/design.md`
    - State the new `HealthClient.get(options?)` signature and update the "Functional, public" example to show a data-row loop (health spec)
    - _Requirements: 7.1_
  - [x] 7.3 Update the TK_36_Document and the FT-1 feature file
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-36-api-tests-health.md` add a `## Verification` table with one row per scenario ("The cases pass against the backend", "Every health case is automated"), each with command, observed result and Node and npm versions
    - Set status `Done` in the task file and in the TK-36 row of the FT-1 feature file; tick the Definition of done items that are met and leave "merged through a PR with green CI" unticked
    - _Requirements: 7.2, 7.3, 7.5_

- [x] 8. Final check
  - Run `npm run check` in `playwright/` one last time; run `git status` and confirm changes are only under `playwright/` and `docs/` with no temporary file or secret, and that a moved `playwright/.env` is restored
  - _Requirements: 7.4, 7.5_

## Notes

- No tasks are marked optional: the tests and their verification are the deliverable.
- The design has no Correctness Properties section, so there are no property test tasks.
- Do not change `TC-HEALTH-04`, `api.fixture.ts`, `playwright.config.ts`, `backend/` or `frontend/`, and do not start TK-37 to TK-40.
- Use `npx playwright test` without `--watch` or UI mode; start the backend as a background process and stop it when the checks end.
- The development machine may run an older Node than 26; record the version used.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["3.2"] },
    { "id": 4, "tasks": ["4"] },
    { "id": 5, "tasks": ["5.1"] },
    { "id": 6, "tasks": ["5.2"] },
    { "id": 7, "tasks": ["5.3"] },
    { "id": 8, "tasks": ["5.4"] },
    { "id": 9, "tasks": ["5.5"] },
    { "id": 10, "tasks": ["6"] },
    { "id": 11, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 12, "tasks": ["8"] }
  ]
}
```
