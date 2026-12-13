# Implementation Plan: TK-66 Profile user information

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `frontend/` (plus `docs/`).

## Tasks

- [x] 1. Claims
  - [x] 1.1 `toProfile` with tests
    - _Requirements: 1.2, 2.1, 3.1_
  - [x] 1.2 `useSessionExpiry` with tests
    - _Requirements: 1.1, 4.1_

- [x] 2. Page
  - [x] 2.1 `ProfileCard` with tests
    - _Requirements: 1.1, 1.2, 2.2, 2.3, 3.2, 4.1_
  - [x] 2.2 Use it in `ProfilePage`
    - _Requirements: 1.1, 1.3_

- [x] 3. Verify and record
  - [x] 3.1 Lint, format, type check, coverage, build; profile on the real tenant
    - _Requirements: 4.2, 4.3_
  - [x] 3.2 `frontend/design/`, task status
    - _Requirements: 4.3_
