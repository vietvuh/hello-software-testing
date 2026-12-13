# Implementation Plan: TK-67 E2E tests for the profile page

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `playwright/` (plus `docs/`).

## Tasks

- [ ] 1. Shared code
  - [ ] 1.1 Claims in the Auth0 stub and `signedIn`
    - _Requirements: 1.3_
  - [ ] 1.2 Extend `ProfilePage`
    - _Requirements: 1.1_

- [ ] 2. Tests
  - [ ] 2.1 Public spec file
    - _Requirements: 1.1, 1.2_
  - [ ] 2.2 Secured spec file
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 3. Verify and record
  - [ ] 3.1 `npm run check`, repeated runs, broken-app run, report search
    - _Requirements: 2.3, 3.1, 3.2_
  - [ ] 3.2 Mapping, case files, design docs, status
    - _Requirements: 3.1_
