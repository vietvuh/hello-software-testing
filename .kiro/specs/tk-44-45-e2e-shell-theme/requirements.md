# Requirements Document

## Introduction

TK-44 and TK-45 automate the remaining FT-2 end-to-end cases: app shell and routes (TK-44)
and the light and dark theme (TK-45). Both are test automation work: they change only
`playwright/`, `docs/` and this spec.

Sources: the [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md)
and [TK-45](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-45-e2e-theme.md)
task files, the [FT-2 test design](../../../docs/test/FT-2/test-design.md) and its test cases,
[playwright/design/](../../../playwright/design/) and `AGENTS.md`. Steps, data and expected
results live in the test case files and are not repeated here.

## Requirements

### Requirement 1: App shell and routes (TK-44)

**User Story:** As a maintainer, I want routing and the top bar tested, so that a change that
breaks navigation is caught.

#### Acceptance Criteria

1. THE file `playwright/tests/e2e/public/app-shell.spec.ts` SHALL automate TC-SHELL-01 to 05,
   with one test per data row.
2. Every test SHALL stub `/config.json` with the valid config.
3. TC-SHELL-03 SHALL assert that the banner has a title without asserting its wording.

### Requirement 2: Theme (TK-45)

**User Story:** As a maintainer, I want the color scheme tested, so that a change that ignores
the system preference is caught.

#### Acceptance Criteria

1. THE file `playwright/tests/e2e/public/theme.spec.ts` SHALL automate TC-THEME-01 for the
   `light` and `dark` rows.
2. The scheme SHALL be judged by the relative luminance of the page background (light above
   0.5, dark below 0.5), with no exact color asserted.
3. IF the page has no opaque background, THEN the test SHALL fail instead of judging it dark.
4. TC-THEME-02 SHALL NOT be automated; its mapping row SHALL stay `Blocked`.

### Requirement 3: Conventions, verification and traceability

#### Acceptance Criteria

1. Every test title SHALL start with its test case ID and contain `@e2e`.
2. Specs SHALL hold no locators, and tests SHALL use no fixed sleeps.
3. With only the frontend running, the `e2e-public` project SHALL pass, and `npm run check`
   SHALL pass with no warnings.
4. In the same change, each automated case SHALL have status `Automated` in
   `playwright/test-cases/e2e/README.md` and name its spec file; TK-44 and TK-45 SHALL be
   marked `Done`; the Playwright README and design docs SHALL describe the new files.
5. The defect found in the theme toggle SHALL be recorded in the FT-2 test design.
