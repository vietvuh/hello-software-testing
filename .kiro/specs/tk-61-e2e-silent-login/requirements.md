# Requirements Document

## Introduction

TK-61 automates the FT-13 cases (`playwright/`). It needs [TK-60](../tk-60-silent-login/requirements.md).

Sources: [TK-61](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md),
the [FT-13 test design](../../../docs/test/FT-13/test-design.md),
[playwright/design/](../../../playwright/design/) and the
[TK-59 spec](../tk-59-e2e-login-logout/design.md).

## Requirements

### Requirement 1: Public cases

#### Acceptance Criteria

1. `tests/e2e/public/silent-login.spec.ts` SHALL automate TC-SILENT-01 to 09, titled with the
   case ID and tagged `@e2e`, one test per data row.
2. THE tests SHALL pass with only the frontend running and no `AUTH0_*` value.
3. IF the app sends an unexpected request to the Auth0 domain, THEN the test SHALL fail.

### Requirement 2: Secured cases

#### Acceptance Criteria

1. `tests/e2e/secured/silent-login.spec.ts` SHALL automate TC-SILENT-10 to 14.
2. Each test SHALL start with no cookies and log in through the app.
3. Trace, video and screenshot SHALL be off, and no token or password SHALL be in any output.
4. IF `useRefreshTokensFallback` is off, THEN TC-SILENT-10 SHALL fail.

### Requirement 3: Browsers

#### Acceptance Criteria

1. The two silent-login files SHALL also run in Firefox and WebKit.
2. A failure caused by cookie rules SHALL be recorded against OQ-13, not hidden by a skip
   without a reason.

### Requirement 4: Quality and traceability

#### Acceptance Criteria

1. `npm run check` and all earlier public E2E tests SHALL pass.
2. Mapping rows and case files SHALL say `Automated` and name the spec file.
3. `playwright/design/` and `playwright/README.md` SHALL match the code.
