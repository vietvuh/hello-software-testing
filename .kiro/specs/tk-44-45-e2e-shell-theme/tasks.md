# Implementation Plan: TK-44 and TK-45 E2E tests for app shell and theme

## Overview

Automate TC-SHELL-01 to 05 and TC-THEME-01. TC-THEME-02 stays `Blocked`. No change under
`frontend/`.

## Tasks

- [x] 1. Extend the shared code
  - [x] 1.1 Add `titleText()` to `TopBar`
    - _Requirements: 1.3, 3.2_
  - [x] 1.2 Add `backgroundColor()` to `AppShellPage` and `src/ui/color.ts`
    - _Requirements: 2.2, 2.3, 3.2_

- [x] 2. TK-44: `tests/e2e/public/app-shell.spec.ts`
  - [x] 2.1 TC-SHELL-01 and 02 (known and unknown routes)
    - _Requirements: 1.1, 1.2, 3.1_
  - [x] 2.2 TC-SHELL-03 (top bar)
    - _Requirements: 1.3_
  - [x] 2.3 TC-SHELL-04 and 05 (navigation)
    - _Requirements: 1.1_

- [x] 3. TK-45: `tests/e2e/public/theme.spec.ts`
  - [x] 3.1 TC-THEME-01, light and dark rows
    - _Requirements: 2.1, 2.2, 2.4_

- [x] 4. Verify
  - [x] 4.1 `npm run check`, `npm run test:e2e:public` and a `--repeat-each=5` run
    - _Requirements: 3.3_
  - [x] 4.2 Show the TC-THEME-01 `dark` row fails when the dark emulation is removed
    - _Requirements: 2.3_

- [x] 5. Update documentation and traceability
  - [x] 5.1 Mapping rows and case files: TC-SHELL-01 to 05 and TC-THEME-01 `Automated`
    - _Requirements: 3.4_
  - [x] 5.2 TK-44 and TK-45 `Done` in the task files and the FT-2 task table
    - _Requirements: 3.4_
  - [x] 5.3 Record the toggle defect under "Open questions" in the FT-2 test design
    - _Requirements: 3.5_
  - [x] 5.4 `playwright/README.md` and `design/design.md`: new specs, `color.ts`, status
    - _Requirements: 3.4_

- [x] 6. Final check: `npm run check` and `git status` shows no temporary files
  - _Requirements: 3.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "3.1"] },
    { "id": 2, "tasks": ["4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 4, "tasks": ["6"] }
  ]
}
```
