# Implementation Plan: FT-4 Landing page with top bar and welcome message (TK-54, TK-55)

## Tasks

- [x] 1. TK-54: the welcome feature
  - [x] 1.1 Add `useWelcomeMessage`, `WelcomeMessage` and its component tests
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1_
  - [x] 1.2 Use it in `LandingPage` and update the tests that expect "Welcome"
    - _Requirements: 1.4, 2.4, 3.1_

- [x] 2. TK-54: quality gate and documents
  - [x] 2.1 Lint, format, type check, unit tests with coverage and build
    - _Requirements: 3.2_
  - [x] 2.2 Update `frontend/design/`
    - _Requirements: 3.3_

- [x] 3. TK-55: test code
  - [x] 3.1 Add `helloStub` and the `LandingPage` Page Object
    - _Requirements: 4.1_
  - [x] 3.2 Add `landing.spec.ts`
    - _Requirements: 4.1_
  - [x] 3.3 Update the FT-2 specs and add TC-CONFIG-10
    - _Requirements: 4.2, 4.3, 4.4_

- [x] 4. Verify
  - [x] 4.1 `npm run check`, `e2e-public` and a `--repeat-each=5` run
    - _Requirements: 4.5_
  - [x] 4.2 Show TC-LAND-03 fails when no error is shown, and check against the real backend
    - _Requirements: 4.6_

- [x] 5. Traceability
  - [x] 5.1 Mapping, case files, FT-2 test design, `playwright/design/` and README
    - _Requirements: 5.1_
  - [x] 5.2 TK-54, TK-55 and FT-4 `Done` in the task, feature and epic files
    - _Requirements: 5.2_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2", "3.3"] },
    { "id": 5, "tasks": ["4.1", "4.2"] },
    { "id": 6, "tasks": ["5.1", "5.2"] }
  ]
}
```
