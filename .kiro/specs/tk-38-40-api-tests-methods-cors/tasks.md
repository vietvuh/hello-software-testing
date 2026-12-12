# Implementation Plan: TK-38, TK-39 and TK-40 functional API tests

## Overview

Automate TC-ERR-19, 20, 21, 24 and TC-CORS-01 to 06. No change under `backend/`.

## Tasks

- [x] 1. TK-38: methods and OPTIONS
  - [x] 1.1 Add `send()` to `PathClient`
    - _Requirements: 1.1_
  - [x] 1.2 Add TC-ERR-19, 20, 21 and 24 to `not-found.spec.ts`
    - _Requirements: 1.1, 1.2, 1.3, 4.1_

- [x] 2. TK-39: CORS with default settings
  - [x] 2.1 Add `CorsClient`, its fixture and `assertions/cors.ts`
    - _Requirements: 2.2_
  - [x] 2.2 Write `cors.spec.ts`
    - _Requirements: 2.1, 2.2, 4.1, 4.2_

- [x] 3. TK-40: several origins
  - [x] 3.1 Write the `secondBackend` fixture
    - _Requirements: 3.2, 3.3, 3.4_
  - [x] 3.2 Write `cors-origins.spec.ts`
    - _Requirements: 3.1_

- [x] 4. Verify
  - [x] 4.1 `npm run check`, `npm run test:api:public` and a `--repeat-each=5` run
    - _Requirements: 4.3_
  - [x] 4.2 Show TC-CORS-01 and 03 fail with `CORS_ALLOWED_ORIGINS=http://other.test`
    - _Requirements: 2.3_
  - [x] 4.3 Show that without `go` only TC-CORS-05 is skipped, and that it fails with `CI` set
    - _Requirements: 3.2, 3.3_

- [x] 5. Update documentation and traceability
  - [x] 5.1 Mapping rows and case files `Automated`; TC-CORS-05 precondition
    - _Requirements: 4.4_
  - [x] 5.2 TK-38 to TK-40 `Done` in the task files and the FT-1 task table
    - _Requirements: 4.4_
  - [x] 5.3 `playwright/README.md`, `design/design.md`, `design/tech.md`: new files, Go
        requirement and the second-backend choice
    - _Requirements: 3.5, 4.4_

- [x] 6. Final check: `npm run check`, no temporary files, no process left running
  - _Requirements: 3.4, 4.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "3.1"] },
    { "id": 1, "tasks": ["1.2", "2.2", "3.2"] },
    { "id": 2, "tasks": ["4.1", "4.2", "4.3"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 4, "tasks": ["6"] }
  ]
}
```
