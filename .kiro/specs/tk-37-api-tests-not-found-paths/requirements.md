# Requirements Document

## Introduction

TK-37 is a test automation task of FT-1 (backend application layout). It automates the cases about which **path** is found, in the new spec file `playwright/tests/api/public/not-found.spec.ts`, and adds one shared not-found assertion that TK-38 reuses (REQ-APP-09, REQ-TST-03):

- `TC-ERR-16` "Unknown path under /backend returns ERR_NOT_FOUND": `GET` on `/backend/v0/nope`, `/backend`, `/backend/`, `/backend/v0`, `/backend/v0/`.
- `TC-ERR-17` "Unknown API version returns ERR_NOT_FOUND": `GET /backend/v1/health`.
- `TC-ERR-18` "Near misses of a known path return ERR_NOT_FOUND": `GET` on `/backend/v0/health/`, `/backend/v0/healthz`, `/backend/v0/HEALTH`, `/backend//v0/health`.
- `TC-ERR-22` "Paths outside /backend do not use the shared body": `GET` on `/`, `/backendx`, `/BACKEND/v0/health`. Expected: status `404`; the body has no `error-code` field.
- `TC-ERR-23` "A token does not change the not-found answer": `GET /backend/v0/nope` with `Authorization: Bearer abc`.

For `TC-ERR-16`, `17`, `18` and `23` the expected result is the not-found response: status `404`, `Content-Type` containing `application/json`, and the body exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}` with no other field.

Expected results come from the case files, `.kiro/steering/product.md` and `backend/api/openapi.yaml`, not from what the running backend returns today. The tests are black box, run over HTTP and need no login. The only credential is the literal header `Authorization: Bearer abc` of `TC-ERR-23`.

Out of scope: the cases about methods (`TC-ERR-19`, `20`, `21`, `24`, TK-38), CORS and hello and greeting tests (later tasks), the health tests (TK-35, TK-36), the `setup` spec, `token.store.ts` and every secured test, and any change in `backend/` or `frontend/`. The five case files already exist, so no new case file is planned unless a mismatch with the contract is found (Requirement 10.5). TK-35 and TK-4 are dependencies and are assumed done.

Scope is `playwright/` and `docs/` only (AGENTS.md "Scope of work").

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-37-api-tests-not-found-paths.md`, the five case files `docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md`, `TC-ERR-17-TK-4-unknown-api-version.md`, `TC-ERR-18-TK-4-near-miss-path.md`, `TC-ERR-22-TK-4-outside-backend.md` and `TC-ERR-23-TK-4-token-on-unknown-path.md`, `docs/test/FT-1/test-design.md`, `playwright/design/design.md` ("Adding a test case"), `playwright/design/tech.md`, `playwright/test-cases/functional/README.md`, `.kiro/steering/product.md`, `backend/api/openapi.yaml`, `AGENTS.md`.

## Glossary

- **Playwright_Project**: The folder `playwright/` at the repository root.
- **Not_Found_Spec**: The file `playwright/tests/api/public/not-found.spec.ts`.
- **Path_Client**: The class in `playwright/src/api/clients/path.client.ts` that sends a `GET` request to a path given by the caller.
- **API_Fixture**: The file `playwright/src/fixtures/api.fixture.ts`, which provides `publicApi`, `healthClient` and `pathClient`.
- **Public_Api**: The fixture `publicApi`, an `APIRequestContext` with `baseURL` from `env.apiBaseUrl` and no `Authorization` header of its own.
- **Not_Found_Assertion**: The exported function `expectNotFound` in `playwright/src/api/assertions/not-found.ts`.
- **Not_Found_Body**: The JSON object `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.
- **Backend**: The Go service reachable at `API_BASE_URL`, default `http://localhost:8000`.
- **Case_Files**: The five files `TC-ERR-16`, `TC-ERR-17`, `TC-ERR-18`, `TC-ERR-22` and `TC-ERR-23` in `docs/test/FT-1/test-cases/`.
- **Path_Row**: One path listed in the test data of a case.
- **Functional_Mapping**: `playwright/test-cases/functional/README.md`.
- **TK_37_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-37-api-tests-not-found-paths.md`.

## Requirements

### Requirement 1: Path client for arbitrary paths

**User Story:** As a test author, I want a client that sends a `GET` to any path exactly as written, so that tests can probe paths the API does not define.

#### Acceptance Criteria

1. THE Path_Client SHALL provide a `get` method that accepts a path and optional request headers and sends `GET` through Public_Api.
2. WHEN the Path_Client `get` method is called, THE Path_Client SHALL send the path as written, with no added or removed slash, no case change and no collapsing of repeated slashes.
3. WHEN the Backend answers with a redirect, THE Path_Client SHALL not follow it, so that the redirect response is the response the test sees.
4. THE API_Fixture SHALL provide a `pathClient` fixture built on Public_Api and SHALL leave the `publicApi` and `healthClient` fixtures unchanged.
5. THE Path_Client SHALL contain no API path of its own, because the caller supplies every path.
6. THE Path_Client SHALL pass `npm run typecheck` under the strict compiler options in `playwright/design/tech.md`.

### Requirement 2: One shared not-found assertion

**User Story:** As a maintainer, I want the expected not-found response defined in one place, so that a change of the contract changes one file and TK-38 can reuse it.

#### Acceptance Criteria

1. THE Not_Found_Assertion SHALL accept an `APIResponse` and be exported from `playwright/src/api/assertions/not-found.ts`.
2. THE Not_Found_Assertion SHALL assert that the response status is `404`.
3. THE Not_Found_Assertion SHALL assert that the `Content-Type` header contains `application/json`.
4. THE Not_Found_Assertion SHALL assert that the parsed body is strictly equal to the Not_Found_Body, so that a missing, renamed or extra field fails the assertion.
5. THE Not_Found_Assertion file SHALL be the only file in `playwright/src/` and `playwright/tests/` that contains the text `ERR_NOT_FOUND` or `Page not Found`.
6. THE Not_Found_Assertion SHALL take no path, method or header as input, so that a spec for any request can use it.
7. THE Not_Found_Assertion SHALL take the expected values from the Case_Files, not from the observed behaviour of the Backend.

### Requirement 3: TC-ERR-16 unknown paths

**User Story:** As a student, I want to see an unknown path answered with the shared not-found response, so that I see how one rule covers many inputs.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL contain one test for each of the five Path_Rows of `TC-ERR-16`, five tests in total.
2. THE Not_Found_Spec SHALL start the title of each `TC-ERR-16` test with `TC-ERR-16` and end it with `@api`, and SHALL name the Path_Row in the title so that each title is unique.
3. WHEN a `TC-ERR-16` test runs against a running Backend, THE test SHALL send `GET` for its Path_Row through the Path_Client without an `Authorization` header.
4. THE `TC-ERR-16` test SHALL assert the response with the Not_Found_Assertion.
5. THE `TC-ERR-16` test SHALL take the Path_Rows from the case file `TC-ERR-16`, not from the observed behaviour of the Backend.

### Requirement 4: TC-ERR-17 unknown API version

**User Story:** As a student, I want to see an unknown API version answered with the not-found response, so that I learn that `v0` is the only version.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL contain one test for `TC-ERR-17`.
2. THE Not_Found_Spec SHALL start the title of the `TC-ERR-17` test with `TC-ERR-17` and end it with `@api`.
3. WHEN the `TC-ERR-17` test runs against a running Backend, THE test SHALL send `GET /backend/v1/health` through the Path_Client without an `Authorization` header.
4. THE `TC-ERR-17` test SHALL assert the response with the Not_Found_Assertion.

### Requirement 5: TC-ERR-18 near misses

**User Story:** As a student, I want to see paths one small change away from a real one rejected, so that I see a boundary test in practice.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL contain one test for each of the four Path_Rows of `TC-ERR-18`, four tests in total.
2. THE Not_Found_Spec SHALL start the title of each `TC-ERR-18` test with `TC-ERR-18` and end it with `@api`, and SHALL name the Path_Row in the title so that each title is unique.
3. WHEN a `TC-ERR-18` test runs against a running Backend, THE test SHALL send `GET` for its Path_Row through the Path_Client, including the trailing slash, the extra letter, the upper-case path and the doubled slash as written.
4. THE `TC-ERR-18` test SHALL assert the response with the Not_Found_Assertion, so that a `200` or a redirect for a near miss fails the test.
5. THE `TC-ERR-18` test SHALL take the Path_Rows from the case file `TC-ERR-18`, not from the observed behaviour of the Backend.

### Requirement 6: TC-ERR-22 outside /backend

**User Story:** As a student, I want to see where the shared not-found rule stops, so that I understand the scope of REQ-APP-09.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL contain one test for each of the three Path_Rows of `TC-ERR-22`, three tests in total.
2. THE Not_Found_Spec SHALL start the title of each `TC-ERR-22` test with `TC-ERR-22` and end it with `@api`, and SHALL name the Path_Row in the title so that each title is unique.
3. WHEN a `TC-ERR-22` test runs against a running Backend, THE test SHALL send `GET` for its Path_Row through the Path_Client without an `Authorization` header.
4. THE `TC-ERR-22` test SHALL assert that the response status is `404`.
5. THE `TC-ERR-22` test SHALL assert that the response body does not contain the text `error-code`.
6. THE `TC-ERR-22` test SHALL leave the content type and the exact body of the response unasserted, because `.kiro/steering/product.md` does not cover paths outside `/backend/*`.

### Requirement 7: TC-ERR-23 token on an unknown path

**User Story:** As a student, I want to see that sending a token to an unknown path does not turn the answer into a `401`, so that I see a security-minded negative test.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL contain one test for `TC-ERR-23`.
2. THE Not_Found_Spec SHALL start the title of the `TC-ERR-23` test with `TC-ERR-23` and end it with `@api`.
3. WHEN the `TC-ERR-23` test runs against a running Backend, THE test SHALL send `GET /backend/v0/nope` through the Path_Client with the per-request header `Authorization: Bearer abc`, so that Public_Api keeps no `Authorization` header of its own.
4. THE `TC-ERR-23` test SHALL assert the response with the Not_Found_Assertion, so that a `401` fails the test.
5. THE `TC-ERR-23` test SHALL use no login, no Auth0 setting and no stored token.

### Requirement 8: Spec quality and independence

**User Story:** As a maintainer, I want the not-found spec to stay simple and independent, so that students can read it on a slide.

#### Acceptance Criteria

1. THE Not_Found_Spec SHALL repeat the Path_Rows of `TC-ERR-16`, `TC-ERR-18` and `TC-ERR-22` inside a loop within `test.describe`, keeping the case ID in each test title, as described in "Adding a test case" in `playwright/design/design.md`.
2. THE Not_Found_Spec SHALL contain 14 tests in total.
3. THE Not_Found_Spec SHALL use no fixed sleep, no locator and no shared state between tests, so that the tests run in any order and in parallel.
4. THE Not_Found_Spec SHALL import `test` and `expect` from the API_Fixture and SHALL contain no copy of the Not_Found_Body.
5. THE Not_Found_Spec SHALL contain no assertion that mirrors an unobserved Backend behaviour, such as the text of Echo's default error outside `/backend`.

### Requirement 9: Running the public API project

**User Story:** As a developer, I want `npm run test:api:public` to run all not-found path cases without credentials, so that I can smoke-check the backend with one command.

#### Acceptance Criteria

1. WHEN the Backend is running with default settings and `npm run test:api:public` runs, THE Playwright_Project SHALL run the 7 health tests and the 14 Not_Found_Spec tests in the project `api-public` and report all 21 as passed.
2. WHEN `npx playwright test --list --project=api-public -g "TC-ERR-(16|17|18|22|23)"` runs, THE Playwright_Project SHALL list 14 tests covering the five case IDs, and no test under any other project.
3. WHILE no `.env` file exists and no `AUTH0_*` variable is set, THE Playwright_Project SHALL run and pass the 14 Not_Found_Spec tests against a running Backend.
4. WHEN `npm run test:api:public` runs, THE Playwright_Project SHALL not start the project `setup`, and no browser SHALL be launched.
5. IF the Backend is not running, THEN `npm run test:api:public` SHALL fail with a connection error that names the target URL and SHALL exit with a non-zero code.

### Requirement 10: Test case traceability

**User Story:** As a maintainer, I want the case files, the mapping and the tests to agree, so that a red run leads back to its test case.

#### Acceptance Criteria

1. WHEN the five cases are automated, THE Functional_Mapping rows for `TC-ERR-16`, `TC-ERR-17`, `TC-ERR-18`, `TC-ERR-22` and `TC-ERR-23` SHALL have the status `Automated` and the spec file `tests/api/public/not-found.spec.ts`.
2. WHEN the five cases are automated, THE `Automated test` field of each Case_File SHALL name `playwright/tests/api/public/not-found.spec.ts` and the title prefix of its tests, in place of "Not yet".
3. THE Functional_Mapping SHALL keep exactly one row per case in `docs/test/*/test-cases/`, and the rows for `TC-ERR-19`, `TC-ERR-20`, `TC-ERR-21` and `TC-ERR-24` SHALL stay `Not yet`.
4. THE TK-37 change SHALL create no new case file.
5. IF a Case_File and the contract in `.kiro/steering/product.md` or `backend/api/openapi.yaml` differ on status, header or body, THEN THE change SHALL stop, record an open question in `docs/test/FT-1/test-design.md`, mark the case `Blocked` in the Functional_Mapping, and ask the user, instead of adapting the test to the Backend.
6. IF a Path_Row cannot be sent as written (for example the HTTP client collapses `//` in `/backend//v0/health`), THEN THE change SHALL record the limitation in the Case_File and in the test, and SHALL ask the user, instead of silently replacing the row.

### Requirement 11: Documentation and backlog

**User Story:** As a student, I want the design documents and the task page to match the code, so that I can trust them.

#### Acceptance Criteria

1. THE `playwright/design/design.md` file SHALL show `path.client.ts` and `assertions/not-found.ts` in the project layout, and SHALL state in the layout rules that a generic client may take the path as input when the path is the test data.
2. THE `playwright/design/design.md` file SHALL show the `pathClient` fixture in the `api.fixture.ts` code and a not-found example in "Writing tests" that calls the Not_Found_Assertion, without a copy of the Not_Found_Body.
3. WHEN the 14 tests are verified, THE TK_37_Document SHALL record one verification row per acceptance scenario ("The cases pass against the backend", "The not-found response is asserted in one place"), with command, observed result and the Node and npm versions, and SHALL set its status to `Done`.
4. WHEN the TK_37_Document status is set to `Done`, THE TK-37 row in `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md` SHALL match.
5. WHEN the change is ready, `npm run check` in `playwright/` SHALL pass, and the TK_37_Document Definition of done item "Code and docs merged through a PR with green CI" SHALL stay unticked until the pull request merges.
6. THE change SHALL stay inside `playwright/` and `docs/`, SHALL not change `backend/`, `frontend/` or any ESLint, Prettier or `.editorconfig` file, and SHALL leave no temporary file.
