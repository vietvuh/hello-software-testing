# TC-LINT-02 Lint catches a problem

A manual, command-based check, run in `backend/` unless stated otherwise. No Go test code
is involved.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-6](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md), scenario "Lint catches a problem" |
| Requirement | REQ-DEL-06 |
| Type | Negative |
| Priority | High |
| Level | Static analysis (command) |
| Verified by | `make lint` before and after a deliberate defect |

- **Preconditions:** TC-LINT-01 passes; clean working tree.
- **Test data:** (a) a bare statement `os.Remove("x")` that discards the returned `error`, added to `internal/handler/health.go`; (b) a badly formatted Go line or file.
- **Steps:**
  1. Add defect (a), run `make lint`.
  2. Revert it with `git checkout -- internal/handler/health.go`.
  3. Add defect (b), run `make lint`.
  4. Revert it (checkout or delete the temporary file).
  5. Run `make lint` again, then `git status --short` and `git diff`.
- **Expected result:** step 1 exits non-zero with an errcheck finding; step 3 exits non-zero with a gofumpt finding; step 5 exits 0 and shows no leftover change.
