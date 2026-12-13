# Implementation Plan: TK-64 Profile access guard

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `frontend/` (plus `docs/`).

## Tasks

- [x] 1. Guard
  - [x] 1.1 `RequireAuth` with tests, wired to `/profile`; update the tests that open it signed out
    - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Return after login
  - [x] 2.1 `returnPath.ts` with tests
    - _Requirements: 2.3, 4.1_
  - [x] 2.2 `LoginPage` and `LoginFailureRedirect` carry the path
    - _Requirements: 2.1, 2.2_
  - [x] 2.3 `onRedirectCallback` and navigation in `AppLayout`
    - _Requirements: 2.1_

- [x] 3. Session restore
  - [x] 3.1 Add `/profile` to the silent login paths
    - _Requirements: 3.1, 3.2_

- [x] 4. Verify and record
  - [x] 4.1 Lint, format, type check, coverage, build; login and reload on the real tenant
    - _Requirements: 4.2_
  - [x] 4.2 `frontend/design/`, `auth/README.md`, task status
    - _Requirements: 4.2_
