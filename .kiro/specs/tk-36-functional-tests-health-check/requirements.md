# Requirements Document

## Introduction

TK-36 is a test automation task of FT-1 (backend application layout). It completes the health suite. TK-35 already automates `TC-HEALTH-04`. TK-36 adds the other two designed cases to the same spec file, `playwright/tests/api/public/health.spec.ts`, looping over the data rows of each case (REQ-APP-08, REQ-TST-03):

- `TC-HEALTH-05` "Health check needs no credentials": `GET /backend/v0/health` with each `Authorization` value `none`, `Bearer abc`, `Bearer ` (empty) and `Basic dXNlcjpwYXNz`. Expected: status `200` and body `{"status":"UP"}` every time, never `401`.
- `TC-HEALTH-06` "Health check ignores extra client input": `GET /backend/v0/health?verbose=1`, and `GET /backend/v0/health` with `Accept: application/xml`. Expected: status `200`, `Content-Type` contains `application/json`, body `{"status":"UP"}`.

Expected results come from the case files, `.kiro/steering/product.md` and `backend/api/openapi.yaml`, not from what the running backend returns today. The tests are black box and run over HTTP with no login.

Out of scope: `TC-HEALTH-04` (TK-35, already automated and left unchanged), not-found, CORS, hello and greeting tests (TK-37 to TK-40 and later), the `setup` spec, `token.store.ts` and every secured test, and any change in `backend/` or `frontend/`. The three health case files already exist, so no new case file or test design change is planned, unless a mismatch with the contract is found (Requirement 6.5). TK-35 and TK-5 are dependencies and are assumed done.

Scope is `playwright/` and `docs/` only (AGENTS.md "Scope of work").

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-36-api-tests-health.md`, `docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md`, `docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md`, `docs/test/FT-1/test-design.md`, `playwright/design/design.md` ("Adding a test case"), `playwright/design/tech.md`, `playwright/test-cases/functional/README.md`, `.kiro/steering/product.md`, `backend/api/openapi.yaml`, `AGENTS.md`.

## Glossary

- **Playwright_Project**: The folder `playwright/` at the repository root.
- **Health_Spec**: The file `playwright/tests/api/public/health.spec.ts`.
- **Health_Client**: The class in `playwright/src/api/clients/health.client.ts` that owns the path `/backend/v0/health`.
- **API_Fixture**: The file `playwright/src/fixtures/api.fixture.ts`, which provides `publicApi` and `healthClient`.
- **Public_Api**: The fixture `publicApi`, an `APIRequestContext` with `baseURL` from `env.apiBaseUrl` and no `Authorization` header of its own.
- **Backend**: The Go service reachable at `API_BASE_URL`, default `http://localhost:8000`.
- **TC_05**: The test case `TC-HEALTH-05` and its Case_File_05.
- **TC_06**: The test case `TC-HEALTH-06` and its Case_File_06.
- **Case_File_05**: `docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md`.
- **Case_File_06**: `docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md`.
- **Credential_Row**: One value of the `Authorization` header in TC_05: none, `Bearer abc`, `Bearer ` (empty) or `Basic dXNlcjpwYXNz`.
- **Input_Row**: One request in TC_06: the query `?verbose=1`, or the header `Accept: application/xml`.
- **Functional_Mapping**: `playwright/test-cases/functional/README.md`.
- **TK_36_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-36-api-tests-health.md`.

## Requirements

### Requirement 1: Health client accepts per-request options

**User Story:** As a test author, I want to send health requests with a custom header or query string through the client, so that specs never repeat the API path.

#### Acceptance Criteria

1. THE Health_Client SHALL accept optional request options (headers and query parameters) in its `get` method.
2. WHEN the Health_Client `get` method is called without options, THE Health_Client SHALL send `GET /backend/v0/health` exactly as before, so that `TC-HEALTH-04` is unchanged.
3. THE Health_Client SHALL remain the only file in `playwright/src/` and `playwright/tests/` that contains the path `/backend/v0/health`.
4. THE Health_Client SHALL pass `npm run typecheck` under the strict compiler options in `playwright/design/tech.md`.

### Requirement 2: TC-HEALTH-05 no credentials needed

**User Story:** As a student, I want to see that a public endpoint ignores any credentials, so that I learn why the health check never returns `401`.

#### Acceptance Criteria

1. THE Health_Spec SHALL contain one test for each Credential_Row of TC_05, four tests in total.
2. THE Health_Spec SHALL start the title of each TC_05 test with `TC-HEALTH-05` and end it with `@api`, and SHALL name the Credential_Row in the title so that each title is unique.
3. WHEN a TC_05 test runs against a running Backend, THE TC_05 test SHALL send `GET /backend/v0/health` through the Health_Client built on Public_Api, with the `Authorization` header of its Credential_Row, or without that header for the row `none`.
4. THE TC_05 test SHALL assert that the response status is `200`.
5. THE TC_05 test SHALL assert that the parsed body is strictly equal to `{ "status": "UP" }`.
6. THE TC_05 test SHALL take the Credential_Row values from Case_File_05, not from the observed behaviour of the Backend.
7. THE TC_05 test SHALL send the `Authorization` header of a Credential_Row as a per-request header, so that Public_Api keeps no `Authorization` header of its own.

### Requirement 3: TC-HEALTH-06 extra client input is ignored

**User Story:** As a student, I want to see that unexpected query strings and `Accept` headers do not change the health response, so that I see an equivalence class of "extra input".

#### Acceptance Criteria

1. THE Health_Spec SHALL contain one test for each Input_Row of TC_06, two tests in total.
2. THE Health_Spec SHALL start the title of each TC_06 test with `TC-HEALTH-06` and end it with `@api`, and SHALL name the Input_Row in the title so that each title is unique.
3. WHEN a TC_06 test runs against a running Backend, THE TC_06 test SHALL send `GET /backend/v0/health?verbose=1`, or `GET /backend/v0/health` with the header `Accept: application/xml`, through the Health_Client built on Public_Api.
4. THE TC_06 test SHALL assert that the response status is `200`.
5. THE TC_06 test SHALL assert that the `Content-Type` header contains `application/json`.
6. THE TC_06 test SHALL assert that the parsed body is strictly equal to `{ "status": "UP" }`.
7. THE TC_06 test SHALL take the Input_Row values from Case_File_06, not from the observed behaviour of the Backend.

### Requirement 4: Spec quality and independence

**User Story:** As a maintainer, I want the health spec to stay simple and independent, so that students can read it on a slide.

#### Acceptance Criteria

1. THE Health_Spec SHALL keep the existing `TC-HEALTH-04 health check returns 200 UP @api` test with its title and assertions unchanged.
2. THE Health_Spec SHALL repeat each data row inside a loop within `test.describe`, keeping the case ID in each test title, as described in "Adding a test case" in `playwright/design/design.md`.
3. THE Health_Spec SHALL use no fixed sleep, no locator and no shared state between tests, so that the tests run in any order and in parallel.
4. THE Health_Spec SHALL import `test` and `expect` from the API_Fixture and SHALL use no token, login or Auth0 setting.
5. THE Health_Spec SHALL contain no assertion that mirrors an unobserved Backend behaviour, such as the exact text of an error.

### Requirement 5: Running the public API project

**User Story:** As a developer, I want `npm run test:api:public` to run all health cases without credentials, so that I can smoke-check the backend with one command.

#### Acceptance Criteria

1. WHEN the Backend is running with default settings and `npm run test:api:public` runs, THE Playwright_Project SHALL run `TC-HEALTH-04`, the four TC_05 tests and the two TC_06 tests in the project `api-public` and report all seven as passed.
2. WHEN `npx playwright test --list --project=api-public -g TC-HEALTH` runs, THE Playwright_Project SHALL list `TC-HEALTH-04`, `TC-HEALTH-05` and `TC-HEALTH-06` tests, seven in total, and no test under any other project.
3. WHILE no `.env` file exists and no `AUTH0_*` variable is set, THE Playwright_Project SHALL run and pass the seven health tests against a running Backend.
4. WHEN `npm run test:api:public` runs, THE Playwright_Project SHALL not start the project `setup`, and no browser SHALL be launched.
5. IF the Backend is not running, THEN `npm run test:api:public` SHALL fail with a connection error that names the target URL and SHALL exit with a non-zero code.

### Requirement 6: Test case traceability

**User Story:** As a maintainer, I want the case files, the mapping and the tests to agree, so that a red run leads back to its test case.

#### Acceptance Criteria

1. WHEN TC_05 and TC_06 are automated, THE Functional_Mapping rows for `TC-HEALTH-05` and `TC-HEALTH-06` SHALL have the status `Automated` and the spec file `tests/api/public/health.spec.ts`.
2. WHEN TC_05 and TC_06 are automated, THE `Automated test` field of Case_File_05 and Case_File_06 SHALL name `playwright/tests/api/public/health.spec.ts` and the title prefix of its tests, in place of "Not yet".
3. THE Functional_Mapping SHALL keep exactly one row per case in `docs/test/*/test-cases/`, and the row for `TC-HEALTH-04` SHALL stay `Automated`.
4. THE TK-36 change SHALL create no new case file.
5. IF a Case_File and the contract in `.kiro/steering/product.md` or `backend/api/openapi.yaml` differ on status, header or body, THEN THE change SHALL stop, record an open question in `docs/test/FT-1/test-design.md`, mark the case `Blocked` in the Functional_Mapping, and ask the user, instead of adapting the test to the Backend.
6. IF a Credential_Row cannot be sent as written (for example the empty `Bearer ` value is changed by the HTTP client), THEN THE change SHALL record the limitation in Case_File_05 and in the test, and SHALL ask the user, instead of silently replacing the row.

### Requirement 7: Documentation and backlog

**User Story:** As a student, I want the design documents and the task page to match the code, so that I can trust them.

#### Acceptance Criteria

1. THE `playwright/design/design.md` file SHALL show the health spec example with a data-row loop where it describes the Health_Client or "Functional, public", and SHALL state the changed signature of the Health_Client `get` method.
2. WHEN the seven health tests are verified, THE TK_36_Document SHALL record one verification row per acceptance scenario ("The cases pass against the backend", "Every health case is automated"), with command, observed result and the Node and npm versions, and SHALL set its status to `Done`.
3. WHEN the TK_36_Document status is set to `Done`, THE TK-36 row in the FT-1 feature file SHALL match.
4. THE change SHALL stay inside `playwright/` and `docs/`, SHALL not change `backend/`, `frontend/` or any ESLint, Prettier or `.editorconfig` file, and SHALL leave no temporary file.
5. WHEN the change is ready, `npm run check` in `playwright/` SHALL pass, and the TK_36_Document Definition of done item "Code and docs merged through a PR with green CI" SHALL stay unticked until the pull request merges.
