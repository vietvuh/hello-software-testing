# Implementation Plan: TK-62 Signed-in landing page

Spec: [requirements.md](requirements.md), [design.md](design.md). Work only in `frontend/`. Each task ends with its unit tests.

## Tasks

- [x] 1. Greeting
  - [x] 1.1 Move `hasMessage` to `src/api/`
    - _Requirements: 4.1_
  - [x] 1.2 `useGreeting.ts`: token and call
    - _Requirements: 1.1, 1.3, 5.1_
  - [x] 1.3 `Greeting.tsx`: loading, message, alert
    - _Requirements: 1.2, 1.4, 4.1_
  - [x] 1.4 Sign out when the session is over
    - _Requirements: 3.1, 3.2, 3.3, 5.2_

- [x] 2. Page and top bar
  - [x] 2.1 `LandingPage.tsx`: visitor or signed in
    - _Requirements: 1.3, 1.4_
  - [x] 2.2 **Profile** link in `TopBar.tsx`
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 3. Verify
  - [x] 3.1 Lint, format, type check, unit tests, build, pin check
    - _Requirements: 5.3_
  - [x] 3.2 Login, greeting, Profile, Logout on the real tenant
    - _Requirements: 1.2, 2.2, 5.2_
  - [x] 3.3 Existing E2E tests; note the four that wait for TK-63
    - _Requirements: 5.3_

- [x] 4. Documents
  - [x] 4.1 `frontend/design/`, status in the task and feature files
    - _Requirements: 5.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3"] },
    { "id": 3, "tasks": ["1.4", "2.2"] },
    { "id": 4, "tasks": ["2.1"] },
    { "id": 5, "tasks": ["3.1", "3.2", "3.3"] },
    { "id": 6, "tasks": ["4.1"] }
  ]
}
```
