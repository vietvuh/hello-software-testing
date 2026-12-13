# Implementation Plan: TK-61 E2E tests for silent login

## Tasks

- [x] 1. Shared code
  - [x] 1.1 Silent requests in the Auth0 stub and the returning-visitor fixture
    - _Requirements: 1.3_
  - [x] 1.2 Move the login and storage helpers to `src/`
    - _Requirements: 2.2_

- [ ] 2. Tests
  - [x] 2.1 `tests/e2e/public/silent-login.spec.ts`
    - _Requirements: 1.1, 1.2_
  - [x] 2.2 `tests/e2e/secured/silent-login.spec.ts`
    - _Requirements: 2.1, 2.2, 2.3_
  - [ ] 2.3 Firefox and WebKit projects (added; Firefox run, WebKit needs system libraries)
    - _Requirements: 3.1, 3.2_

- [x] 3. Verify and record
  - [x] 3.1 Checks, repeated runs, output search and the broken-app run
    - _Requirements: 2.3, 2.4, 4.1_
  - [x] 3.2 Mapping, case files, `playwright/design/`, README and status
    - _Requirements: 4.2, 4.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2"] }
  ]
}
```
