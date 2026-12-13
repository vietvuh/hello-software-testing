# Requirements Document

## Introduction

TK-59 automates the FT-8 end-to-end cases: login and logout through the app (`playwright/`).

Sources: [TK-59](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md),
the [FT-8 test design](../../../docs/test/FT-8/test-design.md),
[playwright/design/](../../../playwright/design/), DEC-30, DEC-32, DEC-33, OQ-25 and the
[TK-58 spec](../tk-58-frontend-login-with-auth0/design.md).

## Requirement analysis

| Cases                               | Identity provider | Credentials | Folder               |
| ----------------------------------- | ----------------- | ----------- | -------------------- |
| TC-LOGIN-01 to 08                   | Stubbed           | None        | `tests/e2e/public/`  |
| TC-LOGIN-09 to 11, TC-LOGOUT-01, 02 | Real Auth0 tenant | Test user   | `tests/e2e/secured/` |

Findings:

- The SDK calls `/oauth/token` from a web worker. A stub on the browser context sees it
  (checked in TK-58), so the stub is installed on the context, not the page.
- The `ui` projects keep a trace on failure. A trace of a real login would hold the password
  and the tokens.
- The `e2e-auth` project starts with the `setup` session. These cases must start signed out.

## Requirements

### Requirement 1: Public cases

#### Acceptance Criteria

1. `tests/e2e/public/login.spec.ts` SHALL automate TC-LOGIN-01 to 08, titled with the case
   ID and tagged `@e2e`, one test per data row.
2. THE tests SHALL pass with only the frontend running and no `AUTH0_*` variable.
3. IF the app sends a request to the Auth0 domain that the stub does not expect, THEN the test
   SHALL fail.
4. IF the login page shows nothing on an Auth0 error, THEN TC-LOGIN-04 SHALL fail.

### Requirement 2: Secured cases

#### Acceptance Criteria

1. `tests/e2e/secured/login.spec.ts` SHALL automate TC-LOGIN-09 to 11 and TC-LOGOUT-01, 02.
2. Each test SHALL start signed out and log in through the app.
3. Trace, video and screenshot SHALL be off for this file.
4. No assertion message, test title or report SHALL hold the password or a token.

### Requirement 3: Quality and traceability

#### Acceptance Criteria

1. `npm run check` and the earlier public E2E tests SHALL pass.
2. The mapping rows and case files SHALL say `Automated` and name the spec file.
3. `playwright/design/` and `playwright/README.md` SHALL match the code.
