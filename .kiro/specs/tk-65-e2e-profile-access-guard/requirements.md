# Requirements Document

## Introduction

Automate the FT-10 cases in `playwright/`. The tests use the app only through the browser.

Sources: [TK-65](../../../docs/epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md),
the [FT-10 test design](../../../docs/test/FT-10/test-design.md),
[playwright/design](../../../playwright/design/design.md).

## Requirements

### Requirement 1: Public cases

#### Acceptance Criteria

1. Each of TC-GUARD-01 to 10 SHALL have a test titled with its ID and tagged `@e2e`.
2. THE tests SHALL run with stubs only and no `AUTH0_*` variable.
3. EACH test SHALL fail on a request to Auth0 it did not arrange.

### Requirement 2: Secured cases

#### Acceptance Criteria

1. TC-GUARD-11 to 13 SHALL run on the real tenant from an empty browser state.
2. Trace, video and screenshot SHALL be off.
3. No password, token or user name SHALL appear in code or assertion messages.

### Requirement 3: Earlier cases and records

#### Acceptance Criteria

1. TC-SHELL-01 SHALL expect the `Login` heading for `/#/profile`, in the case file and the test.
2. THE mapping rows and `Automated test` fields SHALL be updated, and `npm run check` SHALL pass.
3. THE tests SHALL pass on three repeated runs.

## Out of scope

Profile page content (FT-11).
