# Test cases: lint configuration and developer commands (TC-LINT)

Story: [TK-6 Lint configuration and developer commands](../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md)
(requirement REQ-DEL-06). These are manual, command-based checks run in `backend/` unless
stated otherwise. No Go test code is involved.

## TC-LINT-01 Clean code passes lint

| Field | Value |
| --- | --- |
| Story / AC | TK-6, scenario "Clean code passes lint" |
| Type | Positive |
| Priority | High |
| Level | Static analysis (command) |
| Verified by | `make lint`, `make fmt`, `git status --short` |

- **Preconditions:** `backend/.golangci.yml` exists; Go toolchain and network access to download the pinned golangci-lint; working tree has the committed code only.
- **Test data:** the committed backend code.
- **Steps:**
  1. Run `make lint`.
  2. Run `make fmt`.
  3. Run `git status --short`.
- **Expected result:** `make lint` exits 0 with no findings; `make fmt` changes no file, so `git status --short` shows no new modifications.

## TC-LINT-02 Lint catches a problem

| Field | Value |
| --- | --- |
| Story / AC | TK-6, scenario "Lint catches a problem" |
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

## TC-LINT-03 Developer commands

| Field | Value |
| --- | --- |
| Story / AC | TK-6, scenario "Developer commands" |
| Type | Positive |
| Priority | High |
| Level | Build pipeline (command) |
| Verified by | `make ci` |

- **Preconditions:** Go and Node available (`api-check` needs Node); network access; committed code.
- **Test data:** `backend/Makefile`.
- **Steps:**
  1. Run `make ci`.
  2. Read the output for the order of steps.
  3. Check the Makefile for a `docker-build` target and a separate format-check target.
- **Expected result:** exit 0; steps run in the order tidy, lint, test, vuln, build, api-check; the Makefile has no `docker-build` target (delivered by TK-7) and no separate format-check target (the format check is part of `lint`).

## TC-LINT-04 Line endings

| Field | Value |
| --- | --- |
| Story / AC | TK-6, scenario "Line endings" |
| Type | Boundary |
| Priority | Medium |
| Level | Repository configuration (command) |
| Verified by | `git ls-files --eol` in a scratch repository |

- **Preconditions:** root `.gitattributes` contains `* text=auto eol=lf`.
- **Test data:** a text file with CRLF line endings, created in a temporary directory outside the repository.
- **Steps:**
  1. Run `git init` in the temporary directory and copy in the `.gitattributes`.
  2. Write a file with CRLF line endings and run `git add` on it.
  3. Run `git ls-files --eol`.
  4. Delete the temporary directory.
- **Expected result:** the index column shows `i/lf` for the file. In the real repository, `git ls-files --eol` also shows no tracked file as `i/crlf` or `i/mixed`.
