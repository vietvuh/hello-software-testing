# Implementation Plan: TK-6 Lint configuration and developer commands

## Overview

Add `backend/.golangci.yml`, `backend/.editorconfig` and the root `.gitattributes`, fix the few findings the new lint configuration reports in existing code, verify the four acceptance scenarios by running commands, then update the design documents and the backlog status. Backend work stays inside `backend/`; `.gitattributes` and `docs/` are the allowed exceptions. `backend/Makefile` is not changed and `docker-build` is left to TK-7. The design has no Correctness Properties section, so there are no property test tasks.

## Tasks

- [x] 1. Add the configuration files
  - [x] 1.1 Create `backend/.golangci.yml`
    - Content as in the design: `version: "2"`, the twelve linters, formatters gofumpt and goimports, goimports `local-prefixes` list with `github.com/vietvuh/hello-software-testing/backend`
    - No `disable`, no `exclusions`, no `issues.exclude-*` entries
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 1.2 Create `backend/.editorconfig`
    - Content as in the design: `root = true`; LF, final newline, utf-8 for all; Go tabs with `indent_size = 2` and `tab_width = 2`; `Makefile` tabs; `yml, yaml, json, md` two spaces
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 1.3 Create the root `.gitattributes` after checking renormalization risk
    - Before adding it, run `git ls-files --eol` and confirm no tracked file shows `i/crlf` or `i/mixed`
    - Write `* text=auto eol=lf`
    - After adding it, run `git ls-files -z | xargs -0 git add --renormalize --dry-run` and confirm it prints nothing; stop and report if any tracked file would change
    - _Requirements: 7.1, 7.3_

- [x] 2. Make existing code pass lint
  - [x] 2.1 Run `make lint` in `backend/` and fix each finding
    - Expected starting findings: gosec G101 on `CodeIllegalToken` and `CodeTokenRequired` in `internal/apierror/apierror.go`; noctx on `httptest.NewRequest` in `internal/handler/health_test.go`, `internal/server/errorhandler_test.go` (helper `serve`) and `internal/server/server_test.go`
    - gosec G101: add `//nolint:gosec // G101 false positive: public error-code string, not a credential` to each of the two constant lines
    - noctx: use `httptest.NewRequestWithContext(t.Context(), ...)` in test functions and `context.Background()` in the `serve` helper (add the `context` import there); keep helper signatures unchanged
    - Fix any further finding the linter reports in the same way: real defects are fixed, false positives get a single-line `//nolint` with a reason; no config exclusions
    - Run `make fmt` and confirm `git diff --stat` shows only the files above
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 2.2 Run the existing tests after the edits
    - Run `go test -race ./...` in `backend/` and confirm all tests pass unchanged in meaning
    - _Requirements: 2.5_

- [x] 3. Checkpoint - Ensure all tests pass
  - Ensure `make lint` exits 0 and `go test -race ./...` passes, ask the user if questions arise.

- [x] 4. Verify the acceptance scenarios
  - [x] 4.1 Verify that lint catches a problem (TC-LINT-02) and leaves nothing behind
    - Add a call that ignores an `error` result to a handler file (for example a bare `os.Remove("x")` in `internal/handler/health.go`), run `make lint`, and confirm a non-zero exit with an errcheck finding
    - Add a badly formatted Go file or line, run `make lint`, and confirm a gofumpt finding and non-zero exit
    - Revert both with `git checkout -- <file>` or by deleting the temporary file, run `make lint` again to confirm exit 0, and confirm `git status --short` and `git diff` show no leftover defect
    - _Requirements: 3.1, 3.2, 3.3, 5.1_

  - [x] 4.2 Verify line-ending storage (TC-LINT-04)
    - In a temporary directory outside the repository: `git init`, copy in the new `.gitattributes`, write a file with CRLF line endings, `git add` it, and confirm `git ls-files --eol` shows `i/lf`
    - Delete the temporary directory
    - _Requirements: 7.2_

  - [x] 4.3 Run the full developer pipeline (TC-LINT-03)
    - Run `make ci` in `backend/` and confirm exit 0 and the order tidy, lint, test, vuln, build, api-check; confirm the Makefile has no `docker-build` target and no separate format-check target
    - If Node is unavailable for `api-check`, report that and run the other steps individually
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 5.2_

- [x] 5. Update documentation and traceability
  - [x] 5.1 Update the backend design documents
    - `backend/design/tech.md`: in "CI pipeline" replace "tidy → format check → lint" with "tidy → lint (includes the format check)"
    - `backend/design/design.md`: in "Config files" add the goimports `local-prefixes` setting and the rule that false positives are suppressed per line with `//nolint:<linter> // reason`, never with blanket exclusions
    - Check the rest of both files against the delivered files and commands; edit only what is inaccurate
    - _Requirements: 5.3, 8.4_

  - [x] 5.2 Create the test cases and update the backlog status
    - Create `docs/test/TC-LINT-lint-and-make-targets.md` with TC-LINT-01 to TC-LINT-04: link to TK-6 and its scenario, preconditions, test data, steps, expected result, type (positive, negative, boundary) and priority, taken from the design's Testing Strategy
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md`: set status to "In review", add the verification (test case or command) under each scenario, and note that `docker-build` is delivered by TK-7
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md`: set the TK-6 row status to "In review"
    - Do not set any status to "Done"
    - _Requirements: 8.1, 8.2, 8.3, 8.5_

- [x] 6. Final checkpoint - Ensure all tests pass
  - Run `make ci` in `backend/` once more and check `git status --short` lists only the intended files; ensure all tests pass, ask the user if questions arise.

## Notes

- No tasks are marked optional: the verification steps are the deliverable of this story.
- Each task references specific requirements for traceability.
- Task 1.1 and 1.2 write different files, and 1.3 touches the repository root, so all three are independent.
- Task 2.1 depends on 1.1 because the findings come from the new configuration.
- Tasks 4.1 and 4.3 change and then restore tracked files, so they run in separate waves from each other.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["3"] },
    { "id": 4, "tasks": ["4.1", "4.2"] },
    { "id": 5, "tasks": ["4.3"] },
    { "id": 6, "tasks": ["5.1", "5.2"] },
    { "id": 7, "tasks": ["6"] }
  ]
}
```
