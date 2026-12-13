# Implementation Plan: TK-58 Login and logout with Auth0

## Tasks

- [x] 1. SDK and provider
  - [x] 1.1 Install `@auth0/auth0-react` 2.31.0 and block the dependency's install script
    - _Requirements: 5.2_
  - [x] 1.2 Add `AuthProvider` and mount it in `providers.tsx`
    - _Requirements: 1.3, 4.1_

- [x] 2. Screens
  - [x] 2.1 **Login** button and loading state on the login page
    - _Requirements: 1.1, 1.2, 1.3, 2.3_
  - [x] 2.2 **Login** or **Logout** in the top bar
    - _Requirements: 2.2, 2.3, 4.2_
  - [x] 2.3 `LoginFailureRedirect` and the message
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 3. Component tests
  - [x] 3.1 Replace the auth stub with one that fills `Auth0Context`
    - _Requirements: 5.1_
  - [x] 3.2 Tests for the login page, top bar, provider and failed callback
    - _Requirements: 5.1_

- [ ] 4. Verify
  - [x] 4.1 Lint, format, type check, unit tests, build and `e2e-public`
    - _Requirements: 5.2, 5.4_
  - [x] 4.2 Login, errors and logout in Chromium, stubbed and on the real tenant
    - _Requirements: 2.1, 3.1, 4.1, 4.2_
  - [ ] 4.3 Build the container image and check login with its security headers
    - _Requirements: 2.1_

- [ ] 5. Documents and delivery
  - [x] 5.1 `frontend/design/`, README, task and feature status
    - _Requirements: 5.3_
  - [ ] 5.2 Commit, pull request with green CI, TK-58 `Done`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2"] },
    { "id": 5, "tasks": ["4.1", "4.2", "4.3"] },
    { "id": 6, "tasks": ["5.1", "5.2"] }
  ]
}
```
