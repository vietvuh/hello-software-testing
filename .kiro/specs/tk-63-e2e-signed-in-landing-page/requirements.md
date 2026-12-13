# Requirements Document

## Introduction

TK-63 automates the FT-12 cases (`playwright/`). It needs
[TK-62](../tk-62-signed-in-landing-page/requirements.md).

Sources: [TK-63](../../../docs/epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md),
the [FT-12 test design](../../../docs/test/FT-12/test-design.md),
[playwright/design/](../../../playwright/design/) and the
[TK-61 spec](../tk-61-e2e-silent-login/design.md).

## Requirements

### Requirement 1: Public cases

#### Acceptance Criteria

1. `tests/e2e/public/signed-in-landing.spec.ts` SHALL automate TC-LAND-08 to 15, titled with
   the case ID and tagged `@e2e`, one test per data row.
2. THE tests SHALL pass with only the frontend running and no `AUTH0_*` value.
3. THE silent-login tests that sign in SHALL stub `/greeting`.

### Requirement 2: Secured cases

#### Acceptance Criteria

1. `tests/e2e/secured/signed-in-landing.spec.ts` SHALL automate TC-LAND-16 to 18.
2. THE expected name SHALL be read from the access token.
3. Trace, video and screenshot SHALL be off, and no token, password or name SHALL be written
   into the code or a report.

### Requirement 3: The tests catch the fault

#### Acceptance Criteria

1. IF the app sends no `Authorization` header, THEN TC-LAND-08 and 16 SHALL fail.
2. IF the app ignores a `401`, THEN TC-LAND-12 SHALL fail.

### Requirement 4: Quality and traceability

#### Acceptance Criteria

1. `npm run check` and all E2E tests SHALL pass.
2. Mapping rows and case files SHALL say `Automated` and name the spec file.
3. `playwright/design/` and `playwright/README.md` SHALL match the code.
