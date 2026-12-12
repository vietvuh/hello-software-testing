# Implementation Plan: TK-42 and TK-43 E2E tests for config.json

## Overview

Automate TC-CONFIG-01 to 09 on the TK-41 fixtures. TC-CONFIG-10 stays `Blocked`. TK-42 and
TK-43 can be committed or opened as separate pull requests (task 2 goes with whichever is first).

## Tasks

- [x] 1. Close the TK-41 leftovers that these tasks depend on
  - Delete `playwright/tests/e2e/public/_tk41-verify.spec.ts` (it runs in `e2e-public`).
  - Mark TK-41 `Done` in its task file and the FT-2 task table, once `npm run check` passes.
  - TK-41's README and design doc updates are covered by task 6.
  - _Requirements: 4.3_

- [x] 2. Extend the shared code
  - [x] 2.1 Add `FrontendConfig` and type `validConfig` in `src/fixtures/ui.fixture.ts`
    - _Requirements: 2.4_
  - [x] 2.2 Add `appHeading(name)` to `ConfigErrorPage` and `waitForRender()` to `AppShellPage`
    - _Requirements: 3.2, 3.3_
  - [x] 2.3 Add `src/ui/assertions/config-error.ts` and register `expectConfigError` in
        `eslint.config.mjs`
    - _Requirements: 2.2_

- [x] 3. TK-43: `tests/e2e/public/config-errors.spec.ts`
  - [x] 3.1 TC-CONFIG-05 and 06 (cannot be loaded, not JSON)
    - _Requirements: 2.1, 2.2, 3.1_
  - [x] 3.2 TC-CONFIG-07 (missing or invalid setting)
    - _Requirements: 2.1, 2.4_
  - [x] 3.3 TC-CONFIG-08 (deep links, no "Not found")
    - _Requirements: 2.3_

- [x] 4. TK-42: `tests/e2e/public/config.spec.ts`
  - [x] 4.1 TC-CONFIG-01, 02, 03 (stubbed loading)
    - _Requirements: 1.1, 1.2_
  - [x] 4.2 TC-CONFIG-04, 09 (served file, no values in failure output)
    - _Requirements: 1.4, 1.5_

- [x] 5. Verify
  - [x] 5.1 `npm run check`, then `npm run test:e2e:public` and a `--repeat-each=5` run
    - _Requirements: 3.3, 3.4_
  - [x] 5.2 Show TC-CONFIG-02 fails against a throwaway copy of the frontend that renders too early
    - _Requirements: 1.3_

- [x] 6. Update documentation and traceability
  - [x] 6.1 `playwright/test-cases/e2e/README.md`: TC-CONFIG-01 to 09 `Automated`; 10 stays
        `Blocked`. Set each case file's `Automated test` field
    - _Requirements: 4.1_
  - [x] 6.2 TK-42 and TK-43 `Done` in the task files and the FT-2 task table
    - _Requirements: 4.2_
  - [x] 6.3 `playwright/README.md`, `design/design.md`, `design/tech.md`: new specs, page
        objects, assertion and current status
    - _Requirements: 4.3_

- [x] 7. Final check: `npm run check` and `git status` shows no temporary files
  - _Requirements: 3.4_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3"] },
    { "id": 3, "tasks": ["3.1", "3.2", "3.3", "4.1", "4.2"] },
    { "id": 4, "tasks": ["5.1", "5.2"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3"] },
    { "id": 6, "tasks": ["7"] }
  ]
}
```
