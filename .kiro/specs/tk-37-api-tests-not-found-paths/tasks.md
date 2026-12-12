# Implementation Plan: TK-37 Functional tests for not-found paths

## Overview

Check that the five case files and the API contract agree, add a generic `PathClient` with a `pathClient` fixture and one shared `expectNotFound` assertion, write the 14 tests of `TC-ERR-16`, `17`, `18`, `22` and `23` in `not-found.spec.ts`, verify them against a running and a stopped backend (including that paths reach the backend as written), and update the mapping, case files, design documents and backlog. Work stays in `playwright/` and `docs/`. The design has no Correctness Properties section, so there are no property test tasks; the tests written here are the deliverable, and the verification group proves them.

## Tasks

- [x] 1. Confirm the contract before writing tests
  - [x] 1.1 Compare the five case files with the API contract
    - Read `TC-ERR-16`, `17`, `18`, `22` and `23` in `docs/test/FT-1/test-cases/`, `.kiro/steering/product.md` ("Not found") and `backend/api/openapi.yaml`
    - Confirm the not-found response (status `404`, `Content-Type` containing `application/json`, body exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`) agrees for `TC-ERR-16`, `17`, `18` and `23`, and that `TC-ERR-22` (status `404`, no `error-code` field) does not contradict "Paths outside `/backend/*` are not covered by this rule"
    - If they differ, stop: add an open question to `docs/test/FT-1/test-design.md`, mark the case `Blocked` in the mapping and ask the user
    - _Requirements: 2.7, 3.5, 5.5, 10.5_

- [x] 2. Add the shared code
  - [x] 2.1 Create the shared not-found assertion in `playwright/src/api/assertions/not-found.ts`
    - Define `NOT_FOUND_BODY` as the constant object with `error-code` `ERR_NOT_FOUND` and `error-message` `Page not Found`; do not export it
    - Export `async function expectNotFound(response: APIResponse): Promise<void>`: status `404`, then `Content-Type` contains `application/json`, then `(await response.json()) as unknown` `toStrictEqual(NOT_FOUND_BODY)`
    - Take no path, method or header as input; never disable a lint rule globally
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_
  - [x] 2.2 Create `playwright/src/api/clients/path.client.ts`
    - Export `PathRequestOptions` with optional `headers` (`Record<string, string>`) and `PathClient extends BaseClient` with `get(path: string, options?: PathRequestOptions): Promise<APIResponse>`
    - Call `this.api.get(path, { ...options, maxRedirects: 0 })` and add a one-line comment saying a redirect must not be followed because it would hide the answer for the path
    - Contain no API path of its own
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6_
  - [x] 2.3 Add the `pathClient` fixture to `playwright/src/fixtures/api.fixture.ts`
    - Add `pathClient: PathClient` (comment: built on publicApi, any path) to `TestFixtures` and a fixture built on `publicApi`, like `healthClient`
    - Leave `publicApi` and `healthClient` unchanged
    - _Requirements: 1.4_

- [x] 3. Add the not-found tests
  - [x] 3.1 Create `playwright/tests/api/public/not-found.spec.ts` with `TC-ERR-16` and `TC-ERR-17`
    - Import `test` and `expect` from the API fixture and `expectNotFound` from `src/api/assertions/not-found`
    - `unknownPaths` with the five rows of `TC-ERR-16`; loop in `test.describe`; title `TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND: GET <path> @api`; send with `pathClient.get(path)` and call `expectNotFound`
    - One plain test titled `TC-ERR-17 unknown API version returns ERR_NOT_FOUND @api` for `GET /backend/v1/health`
    - Put a comment above each data array that names the case file the rows come from
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 8.1, 8.3, 8.4_
  - [x] 3.2 Add `TC-ERR-18` to the same spec
    - `nearMissPaths` with the four rows: `/backend/v0/health/`, `/backend/v0/healthz`, `/backend/v0/HEALTH`, `/backend//v0/health`
    - Loop in `test.describe`; title `TC-ERR-18 near misses of a known path return ERR_NOT_FOUND: GET <path> @api`; call `expectNotFound`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 8.1, 8.3_
  - [x] 3.3 Add `TC-ERR-22` to the same spec
    - `outsidePaths` with the three rows: `/`, `/backendx`, `/BACKEND/v0/health`
    - Loop in `test.describe`; title `TC-ERR-22 paths outside /backend do not use the shared body: GET <path> @api`; assert `response.status()` is `404` and `await response.text()` does not contain `error-code`
    - Do not use `expectNotFound`; do not assert the content type or the exact body
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 8.1, 8.3, 8.5_
  - [x] 3.4 Add `TC-ERR-23` to the same spec
    - One plain test titled `TC-ERR-23 a token does not change the not-found answer @api`: `pathClient.get('/backend/v0/nope', { headers: { Authorization: 'Bearer abc' } })`, then `expectNotFound`
    - Use no login, no Auth0 setting and no stored token
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 8.2_

- [x] 4. Checkpoint
  - Run `npm run typecheck` and `npm run check` in `playwright/`; fix findings by changing the code; ensure all checks pass, ask the user if questions arise
  - _Requirements: 1.6, 11.5_

- [x] 5. Verify the tests (design checks V2 to V9)
  - [x] 5.1 Verify "The cases pass against the backend" (V2, V3, V4)
    - Start the backend in the background (`go run ./cmd/backend` in `backend/`), with no `.env` in `playwright/` and no `AUTH0_*` variable set (move an existing `playwright/.env` aside and restore it afterwards)
    - `npx playwright test --list --project=api-public -g "TC-ERR-(16|17|18|22|23)"` lists 14 tests, all under `api-public`, covering the five case IDs
    - `npm run test:api:public` reports 21 passed; the output shows no `setup` test and no browser launch
    - If a test fails because the backend answers differently from the case file, do not change the expectation: report it as a possible backend defect and ask the user; if the backend cannot be started, record the check as not run and do not mark the task `Done`
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  - [x] 5.2 Verify the paths and the header are sent as written (V7)
    - Run a throwaway local listener on another port that logs the raw request line and headers and answers `404`; run the 14 tests with `API_BASE_URL` pointing to it; compare each logged line with the case files, in particular `/backend//v0/health`, `/BACKEND/v0/health`, `/backend/`, `/backend/v0/` and `Authorization: Bearer abc` for `TC-ERR-23`; then stop and remove the listener and any script
    - If a path cannot be sent as written, record the limitation in the case file and the test, and ask the user
    - _Requirements: 1.2, 1.3, 3.3, 5.3, 6.3, 7.3, 10.6_
  - [x] 5.3 Verify the tests can fail (V6)
    - With the backend running, change one thing at a time and see the right tests fail: the message text in the helper, then the status `404` in the helper, then one `TC-ERR-18` row to `/backend/v0/health`, then one `TC-ERR-22` row to `/backend/v0/nope`
    - Undo each edit, review the files against the intended content, and run once more to see 21 pass
    - _Requirements: 2.2, 2.3, 2.4, 5.4, 6.4, 6.5, 7.4_
  - [x] 5.4 Verify "Backend not running" (V5)
    - Stop the backend; `npm run test:api:public` exits non-zero and its output contains the connection error and a target URL such as `http://localhost:8000/backend/v0/nope`
    - _Requirements: 9.5_
  - [x] 5.5 Verify "The not-found response is asserted in one place", content and scope (V8, V9)
    - `grep -rn "Page not Found" playwright --include=*.ts --exclude-dir=node_modules` returns one line in `not-found.ts`; the same for `ERR_NOT_FOUND`
    - `path.client.ts` contains no `/backend` path; read `not-found.spec.ts` against Requirements 3 to 8: titles, loops, 14 tests, no sleep, no locator, no token, no copy of the body
    - `git status` shows changes only under `playwright/` and `docs/`, no temporary file, no ESLint, Prettier or `.editorconfig` change, and `health.client.ts` and `health.spec.ts` unchanged
    - _Requirements: 1.5, 2.5, 7.5, 8.2, 8.3, 8.4, 11.6_

- [x] 6. Checkpoint
  - Ensure all checks in task 5 pass, the backend started for verification is stopped, any moved `playwright/.env` is restored, and the throwaway listener is gone, ask the user if questions arise

- [x] 7. Update traceability, documents and the backlog
  - [x] 7.1 Update the mapping and the five case files
    - `playwright/test-cases/functional/README.md`: set the rows `TC-ERR-16`, `17`, `18`, `22`, `23` to `Automated`; keep `TC-ERR-19`, `20`, `21`, `24` at `Not yet` and one row per case; keep the table aligned (Prettier)
    - Each case file: set the `Automated test` field to `playwright/tests/api/public/not-found.spec.ts` and the title prefix, replacing "Not yet (Playwright `@api`)"
    - Create no new case file
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  - [x] 7.2 Update `playwright/design/design.md`
    - Add `path.client.ts` and `assertions/not-found.ts` to the layout tree and the "Built in" paragraph, add a layout rule row for a shared assertion (`src/api/assertions/`) and the sentence that a generic client may take the path as input when the path is the test data
    - Add `pathClient` to the `api.fixture.ts` code, add a short `path.client.ts` snippet, and add a not-found example to "Writing tests" (one looped case plus `expectNotFound`) without a copy of the body
    - _Requirements: 11.1, 11.2_
  - [x] 7.3 Update the TK_37_Document and the FT-1 feature file
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-37-api-tests-not-found-paths.md` add a `## Verification` table with one row per scenario ("The cases pass against the backend", "The not-found response is asserted in one place"), each with command, observed result and Node and npm versions
    - Set status `Done` in the task file and in the TK-37 row of `FT-1-backend-application-layout.md`; tick the Definition of done items that are met and leave "merged through a PR with green CI" unticked
    - _Requirements: 11.3, 11.4, 11.5_

- [x] 8. Final check
  - Run `npm run check` in `playwright/` one last time; run `git status` and confirm changes are only under `playwright/` and `docs/` with no temporary file or secret, and that a moved `playwright/.env` is restored
  - _Requirements: 11.5, 11.6_

## Notes

- No tasks are marked optional: the tests and their verification are the deliverable.
- The design has no Correctness Properties section, so there are no property test tasks.
- Do not change `health.client.ts`, `health.spec.ts`, `playwright.config.ts`, `backend/` or `frontend/`, and do not start TK-38 (methods, `OPTIONS`) or later tasks.
- Expected values come from the case files, not from the backend. A mismatch with the contract means an open question and a `Blocked` case, not an edited expectation.
- Use `npx playwright test` without `--watch` or UI mode; start the backend as a background process and stop it when the checks end.
- The development machine runs Node v22.19.0, below the Node 26 target of `package.json`; record the version used in the verification table. TK-36 ran the same way.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2"] },
    { "id": 5, "tasks": ["3.3"] },
    { "id": 6, "tasks": ["3.4"] },
    { "id": 7, "tasks": ["4"] },
    { "id": 8, "tasks": ["5.1"] },
    { "id": 9, "tasks": ["5.2"] },
    { "id": 10, "tasks": ["5.3"] },
    { "id": 11, "tasks": ["5.4"] },
    { "id": 12, "tasks": ["5.5"] },
    { "id": 13, "tasks": ["6"] },
    { "id": 14, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 15, "tasks": ["8"] }
  ]
}
```
