# Implementation Plan: FT-5 Backend Welcome API (TK-52, TK-53)

## Tasks

- [x] 1. TK-52: default application name
  - [x] 1.1 Add the default in `internal/config` and update the config tests
    - _Requirements: 1.2, 3.1_

- [x] 2. TK-52: the endpoint
  - [x] 2.1 Add `Handlers`, `Hello` and `hello_test.go`
    - _Requirements: 1.1, 1.3, 1.4, 3.1_
  - [x] 2.2 Register the route, pass the handlers through `server.New` and `main`
    - _Requirements: 1.1_
  - [x] 2.3 Router tests: methods, `OPTIONS`, origins
    - _Requirements: 2.1, 2.2, 3.1_

- [x] 3. TK-52: documents and quality gate
  - [x] 3.1 `openapi.yaml`, `make api-docs`, `backend/design/`, README, `.env.example`
    - _Requirements: 3.2_
  - [x] 3.2 `make ci` passes
    - _Requirements: 3.3_

- [x] 4. TK-53: test code
  - [x] 4.1 Generalise the second-backend fixture; adjust TC-CORS-05
    - _Requirements: 4.2, 4.3, 4.4_
  - [x] 4.2 Add `HelloClient`, its fixture and `hello.spec.ts`
    - _Requirements: 4.1_

- [x] 5. Verify
  - [x] 5.1 `npm run check`, the API tests against the new code, and a `--repeat-each=5` run
    - _Requirements: 4.5_
  - [x] 5.2 Show the tests fail when the welcome text is changed
    - _Requirements: 4.6_

- [x] 6. Traceability
  - [x] 6.1 Mapping rows, case files, `playwright/README.md` and `playwright/design/`
    - _Requirements: 5.1_
  - [x] 6.2 TK-52, TK-53 and FT-5 `Done` in the task, feature and epic files
    - _Requirements: 5.2_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3", "3.1"] },
    { "id": 4, "tasks": ["3.2"] },
    { "id": 5, "tasks": ["4.1"] },
    { "id": 6, "tasks": ["4.2"] },
    { "id": 7, "tasks": ["5.1", "5.2"] },
    { "id": 8, "tasks": ["6.1", "6.2"] }
  ]
}
```
