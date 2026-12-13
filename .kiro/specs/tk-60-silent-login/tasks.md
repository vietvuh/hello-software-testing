# Implementation Plan: TK-60 Silent login on the landing and login pages

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `frontend/`.
Each task ends with its own unit tests; tick it when they pass.

## Tasks

- [x] 1. Hidden check
  - [x] 1.1 `src/auth/AuthProvider.tsx`: add `useRefreshTokensFallback` and
    `authorizeTimeoutInSeconds={10}`; extend `AuthProvider.test.tsx`
    - _Requirements: 1.3, 2.1, 2.2, 4.3, 7.1_

- [x] 2. Screens
  - [x] 2.1 `src/pages/LandingPage.tsx`: `LoadingState` while the SDK is loading
    - _Requirements: 3.3_
  - [x] 2.2 `src/pages/LoginPage.tsx`: a signed-in user goes to `/`
    - _Requirements: 3.1, 3.2_

- [x] 3. Full-page check
  - [x] 3.1 `src/auth/hintCookie.ts`: `hasHintCookie(clientId)`, also the `_legacy_` name
    - _Requirements: 1.1, 5.1_
  - [x] 3.2 `src/auth/useSilentLoginFallback.ts`, used by `AppLayout`: one full-page
    `prompt=none` when the SDK removed the hint, only on `/` and `/#/login`
    - _Requirements: 5.1, 5.2, 5.4_
  - [x] 3.3 `src/auth/LoginFailureRedirect.tsx`: a failed silent attempt returns to its page
    with no message
    - _Requirements: 4.1, 5.3_

- [x] 4. Verify
  - [x] 4.1 Lint, format check, type check, unit tests with coverage, build, pin check
    - _Requirements: 8.1, 8.2_
  - [x] 4.2 The behaviour of TC-SILENT-01 to 09 in Chromium with Auth0 stubbed (a throwaway
    script; the lasting tests are TK-61)
    - _Requirements: 1.3, 3.2, 4.1, 4.3, 5.1, 5.3_
  - [x] 4.3 Real tenant: reload, new tab, ended session, logout, storage
    - _Requirements: 2.2, 4.2, 6.1, 6.2, 7.2_
  - [x] 4.4 The existing public and secured E2E tests still pass
    - _Requirements: 8.3_

- [ ] 5. Documents and delivery
  - [x] 5.1 `frontend/design/`, `src/auth/README.md`, this spec's design, status in the task,
    feature and epic files
    - _Requirements: 8.3_
  - [ ] 5.2 Commit, pull request with green CI, TK-60 `Done`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "3.1"] },
    { "id": 2, "tasks": ["3.2"] },
    { "id": 3, "tasks": ["3.3"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["4.2", "4.3", "4.4"] },
    { "id": 6, "tasks": ["5.1", "5.2"] }
  ]
}
```
