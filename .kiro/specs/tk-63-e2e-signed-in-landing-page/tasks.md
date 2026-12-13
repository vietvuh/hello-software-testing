# Implementation Plan: TK-63 E2E tests for the signed-in landing page

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `playwright/` (plus `docs/`).

## Tasks

- [x] 1. Shared code
  - [x] 1.1 `greetingStub` and `signedIn` fixtures
    - _Requirements: 1.2_
  - [x] 1.2 `TopBar.profile()`
    - _Requirements: 1.1_

- [x] 2. Tests
  - [x] 2.1 Public spec file
    - _Requirements: 1.1, 1.2_
  - [x] 2.2 `/greeting` stub in the silent-login tests
    - _Requirements: 1.3_
  - [x] 2.3 Secured spec file
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 3. Verify and record
  - [x] 3.1 Checks, repeated runs, broken-app runs, report search
    - _Requirements: 2.3, 3.1, 3.2, 4.1_
  - [x] 3.2 Mapping, case files, design docs, status
    - _Requirements: 4.2, 4.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["3.2"] }
  ]
}
```
