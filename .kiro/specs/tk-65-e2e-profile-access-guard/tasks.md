# Implementation Plan: TK-65 E2E tests for the profile access guard

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `playwright/` (plus `docs/`).

## Tasks

- [x] 1. Shared code
  - [x] 1.1 `ProfilePage` page object and fixture
    - _Requirements: 1.1_
  - [x] 1.2 Reusable Universal Login step in `log-in.ts`
    - _Requirements: 2.1_

- [x] 2. Tests
  - [x] 2.1 Public spec file
    - _Requirements: 1.1, 1.2, 1.3_
  - [x] 2.2 Secured spec file
    - _Requirements: 2.1, 2.2, 2.3_
  - [x] 2.3 TC-SHELL-01 `/#/profile` row
    - _Requirements: 3.1_

- [x] 3. Verify and record
  - [x] 3.1 `npm run check`, repeated runs, run against an unguarded build
    - _Requirements: 3.2, 3.3_
  - [x] 3.2 Mapping, case files, design docs, status
    - _Requirements: 3.2_
