# Requirements Document

## Introduction

Automate the FT-11 cases in `playwright/`. The tests use the app only through the browser.

Sources: [TK-67](../../../docs/epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md),
the [FT-11 test design](../../../docs/test/FT-11/test-design.md),
[playwright/design](../../../playwright/design/design.md).

## Requirements

### Requirement 1: Public cases

#### Acceptance Criteria

1. Each of TC-PROF-01 to 11 SHALL have a test titled with its ID and tagged `@e2e`.
2. THE tests SHALL run with stubs only and no `AUTH0_*` variable, with locale `en-GB` and time
   zone `UTC`.
3. THE Auth0 stub SHALL take the ID token claims from the test, and keep its current behaviour
   when none are given.

### Requirement 2: Secured cases

#### Acceptance Criteria

1. TC-PROF-12 to 14 SHALL run on the real tenant from an empty browser state.
2. Trace, video and screenshot SHALL be off.
3. No password, token, name or email SHALL appear in code, assertion messages or the report.

### Requirement 3: Records

#### Acceptance Criteria

1. THE mapping rows and `Automated test` fields SHALL be updated, and `npm run check` SHALL pass.
2. THE tests SHALL pass on three repeated runs.
