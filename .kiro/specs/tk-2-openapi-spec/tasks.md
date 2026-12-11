# Implementation Plan: TK-2 Write the OpenAPI spec for all listed APIs

Source: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-2-openapi-spec.md`.
Design: `.kiro/specs/tk-2-openapi-spec/design.md` and `backend/design/design.md`. Work only inside `backend/` (plus the TK-2 status in `docs/`).

## Overview

Write the OpenAPI spec, add lint config and make targets, build a small Go generator for `backend/api/README.md`, add a sync check, and update the backend design docs. Test tasks are optional sub-tasks.

## Tasks

- [x] 1. Write the OpenAPI spec and lint config
  - [x] 1.1 Create `backend/api/openapi.yaml`
    - OpenAPI 3.1.0, info, server `http://localhost:8000`, tags `Public`, `Private`, `Operations`
    - Paths `/backend/v0/hello`, `/greeting`, `/health` (GET only), unique `operationId`, summaries
    - `bearerAuth` scheme applied only to `/greeting`; schemas `Message`, `Health`, `Error` (with `error-code` enum); response `NotFound`; named 401 examples; an example on every response
    - Values copied exactly from `.kiro/steering/product.md`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 1.2 Add `backend/api/redocly.yaml` and the `api-lint` make target
    - Pin `REDOCLY_VERSION` in the Makefile; extend `recommended`; add the custom rule that every response media type has `example` or `examples` (severity error)
    - Verify the assertion syntax against the pinned version; run `make api-lint` (expect exit 0) and once with an example removed (expect non-zero), then restore
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [x] 2. Build the Markdown generator
  - [x] 2.1 Implement `backend/cmd/apidocs`
    - Add `go.yaml.in/yaml/v3` with `go get`; keep `go.mod` tidy
    - Flags `-in`, `-out` (`-` for stdout); load, local `$ref` resolution, render with `text/template`, sorted output, LF, no timestamps, generated-file notice
    - Render per operation: method, path, description, auth, parameters, response table with schemas, JSON examples; plus the shared error format and error-code table
    - Fail with a clear error on bad `$ref` or unsupported schema constructs
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [x] 2.2 Write generator unit tests
    - Table-driven tests in `cmd/apidocs/main_test.go` with a fixture spec and golden Markdown in `testdata/`
    - Cases: golden match, unresolved `$ref` error, unsupported schema error, two runs byte-identical, no `\r`, notice present
    - _Requirements: 8.2, 8.4, 8.5, 8.6_

  - [x] 2.3 Write the contract test for the real spec
    - Load `api/openapi.yaml`; assert exact paths and methods, status codes, field names, error codes and messages from `product.md`, `security` only on `/greeting`, and an example on every response
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 4.5, 5.2_

- [x] 3. Generate docs and wire the sync check
  - [x] 3.1 Add `api-docs` and `api-check` targets and update `ci`
    - `api-docs` writes `api/README.md`; `api-check` runs `api-lint`, regenerates to stdout, diffs with the committed file, prints "run 'make api-docs'" on mismatch
    - Add targets to `.PHONY`; set `ci: tidy lint test vuln build api-check`
    - Run `make api-docs` and commit the generated `backend/api/README.md`
    - _Requirements: 8.1, 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 4. Checkpoint - Ensure all tests pass
  - Run `make ci` in `backend/`; edit the spec without regenerating and confirm `make api-check` fails, then revert
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Update documentation
  - [x] 5.1 Update backend design docs, README and TK-2 status
    - `backend/design/tech.md`: commands table and tooling rows; `backend/design/design.md`: layout (`cmd/apidocs`, `api/redocly.yaml`)
    - `backend/README.md`: links to `api/README.md` and `api/openapi.yaml`, Node requirement for `make api-lint`
    - Set TK-2 status in `docs/epics-and-stories/` and note that the `backend-pr` wiring is TK-8; do not touch `.github/workflows/`
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 6. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Property-based tests do not apply (see design Testing Strategy); tests are example-based.
- Task 1.2 and 2.1 both edit different files, but 2.1 and 3.1 both touch the Makefile or `go.mod`, so they sit in different waves.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.1"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5.1"] },
    { "id": 5, "tasks": ["6"] }
  ]
}
```
