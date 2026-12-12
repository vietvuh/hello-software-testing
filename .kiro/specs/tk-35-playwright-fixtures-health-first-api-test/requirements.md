# Requirements Document

## Introduction

TK-35 is the fourth task of FT-14 (Playwright project initialization and layout). It proves the layout built in TK-33 end to end with one designed test case: it adds the API fixture `publicApi`, a health client, and the first functional test, which automates `TC-HEALTH-04` ("Health check returns 200 UP") against `GET /backend/v0/health` (REQ-TST-03, REQ-TST-08).

The expected result comes from the spec, not from the running code: status `200`, a `Content-Type` that contains `application/json`, and a body that is exactly `{"status":"UP"}` (`.kiro/steering/product.md`, `backend/api/openapi.yaml`, and the case file).

Out of scope, because other tasks own them: ESLint, Prettier, `.editorconfig` and `npm run check` (TK-34, a separate spec in progress); the other health cases `TC-HEALTH-05` and `TC-HEALTH-06` (TK-36); not-found, CORS, hello and greeting tests (TK-37 to TK-40 and later); the `setup` spec, `token.store.ts`, `authApi`, `accessToken` and every secured test (they need FT-3, FT-8 and FT-13); the unreachable-stack check (FT-7). TK-33 (scaffold) and TK-5 (health endpoint) are dependencies and are assumed done.

Scope is `playwright/` and `docs/` only (AGENTS.md "Scope of work"). The test is black box: it uses the HTTP contract, never backend or frontend internals.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-35-first-api-test.md`, `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-playwright-project-layout.md`, `docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md`, `playwright/design/tech.md`, `playwright/design/design.md`, `playwright/design/product.md`, `playwright/test-cases/`, `.kiro/steering/product.md`, `backend/api/openapi.yaml`, `AGENTS.md`.

## Glossary

- **Playwright_Project**: The folder `playwright/` at the repository root (DEC-24).
- **Project_Config**: The file `playwright/playwright.config.ts`, which defines the project `api-public` for `tests/api/public/` with `baseURL` from the Env_Module.
- **Env_Module**: The file `playwright/src/config/env.ts`.
- **Base_Client**: The abstract class in `playwright/src/api/clients/base.client.ts` that holds an `APIRequestContext`.
- **Health_Client**: The class in `playwright/src/api/clients/health.client.ts` that owns the path `/backend/v0/health`.
- **API_Fixture**: The file `playwright/src/fixtures/api.fixture.ts`, which exports `test` and `expect`.
- **Public_Api**: The fixture `publicApi`, an `APIRequestContext` created with `env.apiBaseUrl` and no `Authorization` header.
- **Health_Spec**: The file `playwright/tests/api/public/health.spec.ts`.
- **Health_Test**: The test titled `TC-HEALTH-04 health check returns 200 UP @api` in the Health_Spec.
- **Case_File**: `docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md`.
- **Functional_Mapping**: `playwright/test-cases/functional/README.md`.
- **Backend**: The Go service reachable at `API_BASE_URL`, default `http://localhost:8000`.
- **TK_35_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-35-first-api-test.md`.

## Requirements

### Requirement 1: Health client

**User Story:** As a test author, I want the health path in one client, so that specs never repeat API paths.

#### Acceptance Criteria

1. THE Playwright_Project SHALL contain the Base_Client, which holds the `APIRequestContext` it receives in its constructor.
2. THE Health_Client SHALL extend the Base_Client.
3. WHEN the Health_Client `get` method is called, THE Health_Client SHALL send `GET /backend/v0/health` through its `APIRequestContext` and return the response.
4. THE Health_Client SHALL contain the only copy of the path `/backend/v0/health` in `playwright/src/` and `playwright/tests/`.
5. THE Base_Client and the Health_Client SHALL pass `npm run typecheck` under the strict compiler options in `tech.md`.

### Requirement 2: API fixture

**User Story:** As a test author, I want a ready-made unauthenticated API context, so that public tests need no setup code.

#### Acceptance Criteria

1. THE API_Fixture SHALL export `test`, created with `base.extend` from `@playwright/test`, and `expect`.
2. THE API_Fixture SHALL provide the fixture Public_Api as an `APIRequestContext` whose `baseURL` is `env.apiBaseUrl`.
3. THE Public_Api SHALL send no `Authorization` header.
4. WHEN a test that uses Public_Api ends, THE API_Fixture SHALL dispose the `APIRequestContext`.
5. THE API_Fixture SHALL provide a `healthClient` fixture that is a Health_Client built on Public_Api.
6. THE API_Fixture SHALL import neither `token.store.ts` nor any value read through an Env_Module getter that needs Auth0 settings, so that a test using only Public_Api reads no token and no credential.
7. THE API_Fixture SHALL contain no `authApi`, `accessToken` or other secured fixture, because the secured suite belongs to later tasks.

### Requirement 3: Health test automates TC-HEALTH-04

**User Story:** As a student, I want one test I can trace from the test case to the code, so that I see how a designed case becomes an automated test.

#### Acceptance Criteria

1. THE Health_Spec SHALL contain the Health_Test, whose title is exactly `TC-HEALTH-04 health check returns 200 UP @api`.
2. WHEN the Health_Test runs against a running Backend, THE Health_Test SHALL send `GET /backend/v0/health` through the Health_Client built on Public_Api.
3. THE Health_Test SHALL assert that the response status is `200`.
4. THE Health_Test SHALL assert that the `Content-Type` header contains `application/json`.
5. THE Health_Test SHALL assert that the parsed body is strictly equal to `{ "status": "UP" }`, so that an extra field or a different value fails the test.
6. THE Health_Test SHALL take its expected values from the Case_File and `backend/api/openapi.yaml`, not from the observed response of the Backend.
7. THE Health_Spec SHALL contain exactly one test, because `TC-HEALTH-05` and `TC-HEALTH-06` belong to TK-36.
8. THE Health_Spec SHALL use no fixed sleep and no locator, because the test is a black-box HTTP test.

### Requirement 4: Running the public API project

**User Story:** As a developer, I want `npm run test:api:public` to run the health test, so that I can smoke-check the backend with one command.

#### Acceptance Criteria

1. WHEN the Backend is running and `npm run test:api:public` runs, THE Playwright_Project SHALL run the Health_Test in the project `api-public` and report it as passed.
2. WHEN `npx playwright test --project=api-public -g TC-HEALTH-04` runs against a running Backend, THE Playwright_Project SHALL run exactly one test and report it as passed.
3. IF the Backend is not running, THEN the Health_Test SHALL fail with a connection error that names the target URL, and `npm run test:api:public` SHALL exit with a non-zero code.
4. WHEN `API_BASE_URL` is set, THE Public_Api SHALL send the request to that URL instead of `http://localhost:8000`.
5. WHEN `npx playwright test --list` runs, THE Playwright_Project SHALL list the Health_Test under the project `api-public` and no test under any other project.

### Requirement 5: No credentials, no login

**User Story:** As a student cloning the repository, I want the first test to run without any Auth0 account, so that I can try it in minutes.

#### Acceptance Criteria

1. WHILE no `.env` file exists and no `AUTH0_*` variable is set, THE Health_Test SHALL run and pass against a running Backend.
2. WHEN `npm run test:api:public` runs, THE Playwright_Project SHALL not start the project `setup`, and no browser SHALL be launched.
3. THE Project_Config SHALL keep `api-public` without a `dependencies` entry.

### Requirement 6: Test case traceability

**User Story:** As a maintainer, I want the case, the mapping and the test to agree, so that a red run leads back to its test case.

#### Acceptance Criteria

1. WHEN the Health_Test is automated, THE Functional_Mapping row for `TC-HEALTH-04` SHALL have the status `Automated` and the spec file `tests/api/public/health.spec.ts`.
2. WHEN the Health_Test is automated, THE Case_File field `Automated test` SHALL name `playwright/tests/api/public/health.spec.ts` and the test title, in place of "Not yet".
3. THE rows for `TC-HEALTH-05` and `TC-HEALTH-06` in the Functional_Mapping SHALL keep the status `Not yet`.
4. THE Functional_Mapping SHALL keep exactly one row per case in `docs/test/*/test-cases/`, and no new case file SHALL be created, because `TC-HEALTH-04` is already designed.
5. IF the Case_File and the contract in `.kiro/steering/product.md` differ on status, header or body, THEN THE change SHALL stop and record an open question in `docs/test/FT-1/test-design.md` and mark the case `Blocked` instead of adapting the test to the Backend.

### Requirement 7: Documentation

**User Story:** As a student, I want the design documents to match the code, so that I can trust them.

#### Acceptance Criteria

1. THE `playwright/design/tech.md` and `playwright/design/design.md` files SHALL no longer list the health client, fixtures and first test as missing, and SHALL still list the other missing parts (TK-34 lint and format, `token.store.ts`, Page Objects, `setup` spec, secured tests and the secured fixtures).
2. THE `playwright/design/design.md` file SHALL describe the API_Fixture as built with `publicApi` and `healthClient`, and SHALL keep `authApi`, `accessToken` and `greetingClient` marked as later work.
3. THE `playwright/README.md` file SHALL show how to run the first test with `npm run test:api:public`, and state that no `.env` file is needed.
4. WHEN the Health_Test is verified, THE TK_35_Document SHALL record one verification row per acceptance scenario ("Health test passes", "Backend not running", "No credentials needed") and set its status to `Done`, and the TK-35 row in the FT-14 feature file SHALL match.
5. THE docs and files changed SHALL stay inside `playwright/` and `docs/`, and SHALL not add ESLint, Prettier or `.editorconfig` files, which belong to TK-34.
