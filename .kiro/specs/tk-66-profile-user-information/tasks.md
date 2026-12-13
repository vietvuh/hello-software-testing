# Implementation Plan: TK-66 Profile user information

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `frontend/` (plus `docs/`).

## Tasks

- [ ] 1. Claims
  - [ ] 1.1 `toProfile` with tests
    - _Requirements: 1.2, 2.1, 3.1_
  - [ ] 1.2 `useSessionExpiry` with tests
    - _Requirements: 1.1, 4.1_

- [ ] 2. Page
  - [ ] 2.1 `ProfileCard` with tests
    - _Requirements: 1.1, 1.2, 2.2, 2.3, 3.2, 4.1_
  - [ ] 2.2 Use it in `ProfilePage`
    - _Requirements: 1.1, 1.3_

- [ ] 3. Verify and record
  - [ ] 3.1 Lint, format, type check, coverage, build; profile on the real tenant
    - _Requirements: 4.2, 4.3_
  - [ ] 3.2 `frontend/design/`, task status
    - _Requirements: 4.3_
