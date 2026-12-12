# Requirements Document

## Introduction

FT-4 makes the landing page show the welcome message of the backend. This spec covers its two
tasks: TK-54 (page, `frontend/`) and TK-55 (end-to-end tests, `playwright/`).

Sources: [FT-4](../../../docs/epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md),
[TK-54](../../../docs/epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md),
[TK-55](../../../docs/epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md),
the [FT-4 test design](../../../docs/test/FT-4/test-design.md),
[product.md](../../steering/product.md), DEC-27, DEC-28 and
[frontend/design/](../../../frontend/design/).

## Requirement analysis

| Source requirement | What FT-4 must do | Current state |
| --- | --- | --- |
| REQ-APP-11: landing page with a top bar | Nothing new | Delivered by TK-17 (title, theme toggle, Login) |
| REQ-APP-13: show the welcome message | Call `/hello` and show `message` as the heading | Placeholder heading "Welcome"; no call |
| REQ-APP-14: Login opens `/#/login` | Nothing new; verify | Delivered by TK-17, covered by TC-SHELL-04 |
| Loading and error states (FT-4 scope, DEC-28) | Indicator while waiting; fixed alert on failure | Not built; API client, retry rules and `LoadingState` exist |

Findings:

- FT-4 says "Login button". The delivered control is a link styled as a button (TK-17). It is
  kept, and the tests accept either role.
- The top bar work listed in the FT-4 scope is already done, so TK-54 does not touch it.
- Replacing the placeholder breaks 5 unit test files and several FT-2 E2E specs that expect
  "Welcome". Two of their "is absent" checks would keep passing without checking anything.
- The backend (FT-5) is done. No backend change is needed.

Points no source answers (this spec keeps the current behaviour; none blocks):

- **A backend that never answers.** The API client has no timeout, so the indicator stays. The
  top bar stays usable.
- **A "Try again" button.** None. Reloading recovers.

## Requirements

### Requirement 1: Welcome message (TK-54)

**User Story:** As a visitor, I want to see the welcome message, so that I know the
application is working.

#### Acceptance Criteria

1. WHEN the landing page loads, THE frontend SHALL call `GET <backendUrl>/backend/v0/hello`
   without an `Authorization` header.
2. WHEN the answer is `200` with a non-blank string `message`, THE page SHALL show it as its
   level-1 heading, as plain text.
3. WHILE the answer is pending, including retries, THE page SHALL show a loading indicator.
4. THE top bar with Login SHALL be shown in every state.

### Requirement 2: Failures (TK-54)

#### Acceptance Criteria

1. IF the call fails (error status or no answer) after the default retries, THEN THE page
   SHALL show an alert with exactly "The welcome message is not available right now. Please try
   again later."
2. IF a `200` answer has no non-blank string `message`, THEN the same alert SHALL be shown.
3. THE page SHALL show no status code, error code or response text.
4. WHEN the visitor reloads and the backend works again, THE message SHALL be shown.

### Requirement 3: Frontend quality (TK-54)

#### Acceptance Criteria

1. Component tests SHALL cover the message, loading and error states.
2. Lint, format check, type check and unit tests with coverage SHALL pass.
3. `frontend/design/` SHALL match the behaviour.

### Requirement 4: End-to-end tests (TK-55)

#### Acceptance Criteria

1. `playwright/tests/e2e/public/landing.spec.ts` SHALL automate TC-LAND-01 to 07, titled with
   the case ID and tagged `@e2e`, one test per data row.
2. TC-CONFIG-10 SHALL be automated.
3. The FT-2 specs SHALL stub `/hello`, so the public E2E tests need only the frontend.
4. The "no app heading" checks SHALL fail if the welcome message is shown.
5. `npm run check` and the whole `e2e-public` project SHALL pass.
6. IF the page shows nothing when the call fails, THEN TC-LAND-03 SHALL fail.

### Requirement 5: Traceability

#### Acceptance Criteria

1. Mapping rows and case files SHALL say `Automated` and name the spec file.
2. TK-54, TK-55 and FT-4 SHALL be marked `Done` after verification.
