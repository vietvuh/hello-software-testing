# Implementation Plan: TK-4 Shared error model and not-found handling

## Overview

Add `internal/apierror` (type, codes, constructors) and a custom Echo `HTTPErrorHandler` in `internal/server`, install it in `server.New`, then cover the story's acceptance scenarios with table-driven tests. All work stays inside `backend/` (plus the TK-4 story document for the test list). Language: Go, Echo v5.4.7, testify.

## Tasks

- [x] 1. Implement the shared error type
  - [x] 1.1 Create `backend/internal/apierror/apierror.go` and delete `doc.go`
    - Define `Error{Status int json:"-"; Code string json:"error-code"; Message string json:"error-message"}` with `Error()` and `StatusCode()`
    - Define constants `CodeNotFound`, `CodeIllegalToken`, `CodeTokenRequired`, `CodeInternal`
    - Add constructors `NotFound()`, `IllegalToken()`, `TokenRequired()`, `Internal()` with the exact status and message pairs from the design
    - Keep the package free of Echo imports
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 1.2 Write table-driven unit tests in `apierror_test.go`
    - Four constructor rows: status, code, message
    - Marshalled JSON of each constructor equals the contract body exactly
    - _Requirements: 1.3, 1.4_

  - [x] 1.3 Write property test for error body shape and round trip
    - **Property 1: Error body shape and round trip**
    - Use `testing/quick` with `MaxCount: 100`; tag `// Feature: tk-4-error-model-not-found, Property 1: Error body shape and round trip`
    - **Validates: Requirements 1.2, 1.5**

- [x] 2. Implement the HTTP error handler
  - [x] 2.1 Create `backend/internal/server/errorhandler.go` and install it
    - Add `newErrorHandler(logger *slog.Logger) echo.HTTPErrorHandler` and `isBackendPath(path string) bool` (`/backend` or prefix `/backend/`)
    - Order: committed response, then `errors.As` to `*apierror.Error`, then non-Backend_Path delegates to `echo.DefaultHTTPErrorHandler(false)`, then `echo.StatusCode(err)` 404 or 405 writes `apierror.NotFound()`, otherwise log and write `apierror.Internal()`
    - Delete the `Allow` header before writing any Error_Body; write with `c.JSON` so `Content-Type` is `application/json`
    - Log method, path, request ID and error text only, never headers
    - In `server.go` set `e.HTTPErrorHandler = newErrorHandler(logger)` and remove the TK-4 placeholder comment
    - _Requirements: 2.1, 2.5, 2.6, 2.7, 3.2, 4.1, 4.2, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 7.1_

  - [x] 2.2 Write table-driven handler tests in `errorhandler_test.go`
    - Not-found table from the story: `GET /backend/v0/nope`, `GET /backend/v1/health`, `POST /backend/v0/health`, `DELETE /backend/v0/health`, `/backend`, `/backend/`; assert 404, exact body, `Content-Type`, no `Allow` header
    - Test routes on the test server: 200 route unaffected, route that writes then returns an error (response unchanged), routes returning `TokenRequired()` and `IllegalToken()` (401 and exact bodies), wrapped `*apierror.Error`, panicking route with a marker string (500, `ERR_INTERNAL`, no marker or stack trace in body)
    - Log capture: 500 log contains the error text and not an `Authorization` marker value
    - `GET /backendx/anything` and `GET /other` return Echo's default 404 without `error-code`
    - Name tests after the story scenarios, for example `TC-ERR-01 not found under /backend`
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 3.1, 3.2, 4.3, 4.4, 5.1, 5.3, 5.4, 5.5, 6.1, 6.2_

  - [x] 2.3 Write property test for unmatched Backend_Path requests
    - **Property 2: Unmatched requests under /backend return ERR_NOT_FOUND**
    - File `errorhandler_property_test.go`; generator for safe path suffixes and a fixed method list, excluding registered pairs
    - **Validates: Requirements 2.1, 2.5, 2.6, 2.7**

  - [x] 2.4 Write property test for Api_Error rendering
    - **Property 3: Api_Error values are rendered as carried**
    - Status in 400..599, randomly wrapped with `%w`
    - **Validates: Requirements 4.1, 4.2**

  - [x] 2.5 Write property test for non-leaking internal errors
    - **Property 4: Internal errors do not leak details**
    - **Validates: Requirements 5.2, 5.3**

  - [x] 2.6 Write property test for paths outside /backend
    - **Property 5: Paths outside /backend keep the default 404**
    - **Validates: Requirements 6.1, 6.2**

- [x] 3. Checkpoint - Ensure all tests pass
  - Run `make test` and `make lint` in `backend/`; ensure all tests pass, ask the user if questions arise.

- [x] 4. Update documentation
  - [x] 4.1 Update backend design and the TK-4 story document
    - Add an "Error model" section to `backend/design/design.md` (type, four codes, handler rules, `ERR_INTERNAL` outside the public contract) and update the layout line for `apierror.go`
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md` list the automated test names that implement each scenario
    - Do not edit `backend/api/openapi.yaml` or `README.md`
    - _Requirements: 7.2, 7.3, 7.4_

- [x] 5. Final checkpoint - Ensure all tests pass
  - Run `make ci` in `backend/` (the `api-check` step needs Node); ensure the `cmd/apidocs` contract test still passes and all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Property tests use the standard library `testing/quick`, so `go.mod` gains no dependency.
- Test tasks 2.3 to 2.6 share a new file or helpers from 2.2; they run after it.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3", "2.4", "2.5", "2.6"] },
    { "id": 4, "tasks": ["3"] },
    { "id": 5, "tasks": ["4.1"] },
    { "id": 6, "tasks": ["5"] }
  ]
}
```
