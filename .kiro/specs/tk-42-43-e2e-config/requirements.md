# Requirements Document

## Introduction

TK-42 and TK-43 automate the FT-2 end-to-end cases for the runtime configuration
(`/config.json`): loading it (TK-42) and rejecting a missing or invalid one (TK-43). Both are
test automation work on top of the TK-41 fixtures. They change only `playwright/`, `docs/` and
this spec; the frontend is tested through the browser and is not changed.

Sources: the [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md)
and [TK-43](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md)
task files, the [FT-2 test design](../../../docs/test/FT-2/test-design.md) and its test cases,
[playwright/design/](../../../playwright/design/) and `AGENTS.md`. Steps, data and expected
results live in the test case files and are not repeated here.

## Requirements

### Requirement 1: Loading config.json (TK-42)

**User Story:** As a maintainer, I want the config loading cases automated, so that a change
that breaks start-up configuration is caught.

#### Acceptance Criteria

1. THE file `playwright/tests/e2e/public/config.spec.ts` SHALL automate TC-CONFIG-01, 02, 03,
   04 and 09.
2. TC-CONFIG-10 SHALL NOT be automated; its mapping row SHALL stay `Blocked`.
3. IF the app renders a page before `/config.json` has arrived, THEN TC-CONFIG-02 SHALL fail.
4. TC-CONFIG-04 and TC-CONFIG-09 SHALL use the `config.json` really served, with no stub.
5. Failure messages and attachments added by these tests SHALL NOT print values of the served
   `config.json`.

### Requirement 2: Missing or invalid config.json (TK-43)

**User Story:** As a maintainer, I want the bad-config cases automated, so that a user never
gets a blank or half-working app.

#### Acceptance Criteria

1. THE file `playwright/tests/e2e/public/config-errors.spec.ts` SHALL automate TC-CONFIG-05,
   06, 07 and 08, with one test per data row of each case.
2. Every row SHALL assert that "Configuration error" is visible, and that there is no top bar
   **Login** and no "Welcome", "Login" or "Profile" page heading.
3. TC-CONFIG-08 SHALL also assert that there is no "Not found" heading.
4. Invalid configs SHALL be derived in code from `test-data/config/valid.json`.

### Requirement 3: Conventions and verification

#### Acceptance Criteria

1. Every test title SHALL start with its test case ID and contain `@e2e`.
2. Specs SHALL hold no locators; locators SHALL live in `src/ui/`.
3. Tests SHALL be independent and use no fixed sleeps.
4. WHEN the `e2e-public` project runs with only the frontend running, all automated cases
   SHALL pass, and `npm run check` SHALL pass with no warnings.

### Requirement 4: Traceability

#### Acceptance Criteria

1. In the same change, each automated case SHALL have status `Automated` in
   `playwright/test-cases/e2e/README.md`, and its `Automated test` field SHALL name the spec file.
2. TK-42 and TK-43 SHALL be marked `Done` in their task files and in the FT-2 task table,
   after the cases pass.
3. `playwright/README.md` and `playwright/design/` SHALL describe the new files.
