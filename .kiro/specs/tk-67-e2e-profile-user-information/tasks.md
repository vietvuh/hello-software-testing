# Implementation Plan: TK-67 E2E tests for the profile page

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `playwright/` (plus `docs/`).

## Tasks

- [x] 1. Shared code
  - [x] 1.1 Claims in the Auth0 stub and `signedIn`
    - _Requirements: 1.3_
  - [x] 1.2 Extend `ProfilePage`
    - _Requirements: 1.1_

- [x] 2. Tests
  - [x] 2.1 Public spec file
    - _Requirements: 1.1, 1.2_
  - [x] 2.2 Secured spec file
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 3. Verify and record
  - [x] 3.1 `npm run check`, repeated runs, broken-app run, report search
    - _Requirements: 2.3, 3.1, 3.2_
  - [x] 3.2 Mapping, case files, design docs, status
    - _Requirements: 3.1_
