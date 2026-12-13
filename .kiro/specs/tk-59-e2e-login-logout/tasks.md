# Implementation Plan: TK-59 E2E tests for login and logout

## Tasks

- [x] 1. Test code
  - [x] 1.1 Add the Auth0 stub, the `LoginPage` Page Object and `TopBar.logout()`
    - _Requirements: 1.3_
  - [x] 1.2 Add `tests/e2e/public/login.spec.ts`
    - _Requirements: 1.1, 1.2_
  - [x] 1.3 Add `tests/e2e/secured/login.spec.ts`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 2. Verify
  - [x] 2.1 `npm run check`, `e2e-public`, repeated runs and the secured file
    - _Requirements: 1.2, 3.1_
  - [x] 2.2 No password or token in the output; TC-LOGIN-04 catches a missing alert
    - _Requirements: 1.4, 2.4_

- [ ] 3. Traceability
  - [x] 3.1 Mapping, case files, `playwright/design/` and README
    - _Requirements: 3.2, 3.3_
  - [ ] 3.2 Commit, pull request with green CI, TK-59 `Done`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "2.2"] },
    { "id": 3, "tasks": ["3.1", "3.2"] }
  ]
}
```
