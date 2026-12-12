# Requirements Document

## Introduction

TK-38, TK-39 and TK-40 automate the remaining FT-1 functional API cases: allowed methods and
`OPTIONS` (TK-38), CORS with the default settings (TK-39) and CORS with several origins
(TK-40). All are test automation work: they change only `playwright/`, `docs/` and this spec.

Sources: the [TK-38](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-38-api-tests-not-found-methods.md),
[TK-39](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-39-api-tests-cors.md)
and [TK-40](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-40-api-tests-cors-several-origins.md)
task files, the [FT-1 test design](../../../docs/test/FT-1/test-design.md) and its test cases,
`backend/api/openapi.yaml`, [product.md](../../steering/product.md) ("CORS"),
[playwright/design/](../../../playwright/design/) and `AGENTS.md`. Steps, data and expected
results live in the test case files and are not repeated here.

## Requirements

### Requirement 1: Methods and OPTIONS (TK-38)

**User Story:** As an API consumer, I want unsupported methods tested, so that the service
never answers them with an unexpected response.

#### Acceptance Criteria

1. THE file `playwright/tests/api/public/not-found.spec.ts` SHALL also automate TC-ERR-19, 20,
   21 and 24, with one test per data row.
2. TC-ERR-19 SHALL also assert that there is no `Allow` header.
3. TC-ERR-20 SHALL assert status 404, the content type and an empty body.

### Requirement 2: CORS with default settings (TK-39)

**User Story:** As a maintainer, I want CORS tested, so that only the allowed origin can read
responses from a browser.

#### Acceptance Criteria

1. THE file `playwright/tests/api/public/cors.spec.ts` SHALL automate TC-CORS-01, 02, 03, 04
   and 06, with one test per data row.
2. THE tests SHALL assert both the headers that must be present and those that must be absent.
3. IF the backend runs with `CORS_ALLOWED_ORIGINS=http://other.test`, THEN TC-CORS-01 and
   TC-CORS-03 SHALL fail.

### Requirement 3: Several origins (TK-40)

**User Story:** As a maintainer, I want several allowed origins tested without reconfiguring
the running stack.

#### Acceptance Criteria

1. THE file `playwright/tests/api/public/cors-origins.spec.ts` SHALL automate TC-CORS-05
   against a second backend started by the test with `http://a.test, http://b.test`.
2. IF the second backend cannot be started, THEN only TC-CORS-05 SHALL be affected: the other
   tests SHALL still run.
3. Without Go, TC-CORS-05 SHALL be skipped with the reason when run locally, and SHALL fail
   when `CI` is set.
4. The second backend SHALL use a free port, SHALL not read `backend/.env`, and SHALL be
   stopped after the test.
5. THE choice SHALL be recorded in `playwright/design/`.

### Requirement 4: Conventions, verification and traceability

#### Acceptance Criteria

1. Every test title SHALL start with its test case ID and contain `@api`.
2. No test SHALL need a login or a browser.
3. With the default backend running, `npm run test:api:public` SHALL pass, and `npm run check`
   SHALL pass with no warnings.
4. In the same change, each automated case SHALL have status `Automated` in
   `playwright/test-cases/functional/README.md` and name its spec file; TK-38 to TK-40 SHALL be
   marked `Done`; the Playwright README and design docs SHALL describe the new files.
