# Design Document

## Overview

TK-6 is a configuration task. It adds three files and makes a small number of fixes so the existing code passes the new lint configuration:

- `backend/.golangci.yml`: golangci-lint v2 configuration with the Linter_Set, the Formatter_Set and the goimports Local_Prefix.
- `backend/.editorconfig`: whitespace rules from the design reference.
- `.gitattributes` (repository root): `* text=auto eol=lf`.
- Small fixes to existing Go code, found by a dry run of the new configuration (see Findings below).
- Documentation and traceability updates.

`backend/Makefile` already has every target the story names, so it is not changed. TK-3 provides the code that must pass lint.

### Design decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Lint config content | The reference file (`docs/references/backend-techstack-and-layout.md` §7) plus the goimports `local-prefixes` setting | The story names this set; `local-prefixes` is required by the story's formatter wording and groups project imports last |
| Default linters | Keep golangci-lint v2's `default: standard` (errcheck, govet, ineffassign, staticcheck, unused) and add the others | The reference lists these five explicitly; enabling them again is harmless and keeps the file self-describing |
| Format check in CI | No new target. `golangci-lint run` already reports gofumpt and goimports issues, so `make lint` is the format check | Checked with golangci-lint v2.15.0: a badly formatted file made `run` exit 1 with a gofumpt finding. A second `fmt --diff` step would duplicate the report and slow CI |
| `docker-build` | Excluded | Belongs to TK-7 (`backend/design/tech.md`) |
| False positive suppression | `//nolint:gosec` on the affected line with a reason | Narrowest scope; no path or rule exclusions in the config (Requirement 1.6) |
| Real findings | Fix the code | Requirement 2.4 |
| Makefile changes | None | All story targets exist; the `ci` order matches Requirement 4.5 |
| `.editorconfig` location | `backend/.editorconfig`, with `root = true` | Per the story; the frontend gets its own later |
| `.gitattributes` location | Repository root | Git reads it from there; allowed exception in AGENTS.md |
| Property-based tests | Not used | See Testing Strategy |

### Findings from a dry run

The reference configuration was run against the current code with golangci-lint v2.15.0 (the version pinned in the Makefile), from a temporary copy of the config, before this spec was written. Result: 5 Findings, and `fmt --diff` clean (the code already meets gofumpt and goimports).

| Finding | Where | Verdict | Fix |
| --- | --- | --- | --- |
| gosec G101 "Potential hardcoded credentials" | `internal/apierror/apierror.go`: `CodeIllegalToken`, `CodeTokenRequired` | False positive. The values are public error-code strings (`ERR_ILLEGAL_TOKEN`, `ERR_TOKEN_REQUIRED`) fixed by the API contract; G101 matches on the word "token" in the name | `//nolint:gosec // G101 false positive: public error-code string, not a credential` on each of the two lines. The constants cannot be renamed away from the problem: the values are contract text |
| noctx `httptest.NewRequest must not be called` | `internal/handler/health_test.go:25`, `internal/server/errorhandler_test.go:59` (helper `serve`), `internal/server/server_test.go:28` | Real, cheap to fix, no behaviour change | Use `httptest.NewRequestWithContext`. In test functions pass `t.Context()` (Go 1.24+). The `serve` helper has no `*testing.T`, so it uses `context.Background()` rather than changing the signature for its many callers |

The server_test.go finding is reported once; the other `NewRequest` call in that file (`req := httptest.NewRequest(...)` inside the "passed through when present" subtest) is fixed the same way. The implementation task re-runs the linter and fixes every remaining `NewRequest` it reports, so the list above is a starting point, not a closed list.

## Architecture

```mermaid
flowchart LR
    D[Developer or CI] -->|make lint / make fmt| M[backend/Makefile]
    M -->|go run golangci-lint@v2.15.0| G[golangci-lint]
    G -->|reads| C[backend/.golangci.yml]
    G -->|checks| S[backend Go code]
    E[Editor] -->|reads| EC[backend/.editorconfig]
    GIT[git add / checkout] -->|reads| GA[.gitattributes]
```

Three independent mechanisms keep the code consistent: the linter (code quality and formatting, checked by CI), the editor configuration (what a developer's editor produces) and Git attributes (what Git stores). CI relies only on the first and third; `.editorconfig` helps editors and has no enforcement.

## Components and Interfaces

### `backend/.golangci.yml`

```yaml
version: "2"
linters:
  enable:
    - govet
    - staticcheck
    - errcheck
    - ineffassign
    - unused
    - errorlint
    - bodyclose
    - noctx
    - contextcheck
    - gosec
    - revive
    - misspell
formatters:
  enable:
    - gofumpt
    - goimports
  settings:
    goimports:
      local-prefixes:
        - github.com/vietvuh/hello-software-testing/backend
```

golangci-lint v2 takes `local-prefixes` as a list. There is no `issues.exclude-*`, no `linters.exclusions` and no `disable` entry.

### `backend/.editorconfig`

```ini
root = true

[*]
end_of_line = lf
insert_final_newline = true
charset = utf-8

[*.go]
indent_style = tab
indent_size = 2
tab_width = 2

[Makefile]
indent_style = tab

[*.{yml,yaml,json,md}]
indent_style = space
indent_size = 2
```

Go keeps real tab characters because gofmt and gofumpt require them. `tab_width = 2` only changes how editors display a tab.

### `.gitattributes`

```gitattributes
* text=auto eol=lf
```

`text=auto` lets Git detect text files and leave binaries alone. `eol=lf` makes the working-tree copy LF on every platform (including Windows checkouts) and stores LF in the index. Renormalization risk: adding the rule can make Git report existing files as modified if any tracked file has CRLF in the index. Verified before the spec: `git ls-files --eol` lists all 34 tracked files as `i/lf w/lf`, so the rule changes nothing. The implementation re-checks this with `git ls-files --eol` and `git add --renormalize --dry-run` limited to tracked paths (`git ls-files -z | xargs -0 git add --renormalize --dry-run` prints nothing for unchanged files, unlike a plain `git add --renormalize --dry-run .`, which also lists untracked files).

### Source changes

- `internal/apierror/apierror.go`: two `//nolint:gosec` comments, as in the table above.
- `internal/handler/health_test.go`, `internal/server/errorhandler_test.go`, `internal/server/server_test.go`: `httptest.NewRequestWithContext` in place of `httptest.NewRequest`. Imports gain `context` only in `errorhandler_test.go`.

No production behaviour changes.

### Makefile

Unchanged. For reference, the targets and what each does are already listed in `backend/design/tech.md` (Commands). `ci` runs `tidy lint test vuln build api-check` in this order, which satisfies Requirement 4.5. The comment block at the top of the Makefile already explains the `GOTOOLCHAIN` pin that lets `go run` build the linter with a Go version new enough to lint this module.

### Documentation

- `backend/design/tech.md`, CI pipeline paragraph: change "tidy → format check → lint → test" to "tidy → lint (includes the format check) → test", because there is no separate format step. Add the files to the Version pinning or Commands notes only if needed; the Commands table already lists `make fmt` and `make lint`.
- `backend/design/design.md`: the layout tree and "Config files" paragraph already name `.golangci.yml` and `.editorconfig`. Add the `local-prefixes` setting and a sentence that false positives are suppressed per line with `//nolint:<linter> // reason`, never with blanket exclusions.
- `docs/epics-and-stories/.../FT-1-tasks/TK-6-lint-and-make-targets.md`: status "In review", verification list per scenario, and a note that `docker-build` is delivered by TK-7.
- `docs/epics-and-stories/.../FT-1-backend-application-layout.md`: TK-6 row status "In review".
- `docs/test/TC-LINT-lint-and-make-targets.md`: test cases TC-LINT-01 to TC-LINT-04 (below).

## Data Models

None. The deliverables are configuration files. The mapping from story scenario to test case and check:

| Story scenario | Test case | Verified by |
| --- | --- | --- |
| Clean code passes lint | TC-LINT-01 | `make lint` exits 0 with no findings; `make fmt` leaves `git status` clean |
| Lint catches a problem | TC-LINT-02 | Add a call that ignores an `error` result in a handler file (for example `os.Remove("x")` as a bare statement); `make lint` exits non-zero with an errcheck finding; revert; `make lint` exits 0 |
| Developer commands | TC-LINT-03 | `make ci` exits 0 and prints the steps in order |
| Line endings | TC-LINT-04 | In a scratch clone or temporary file: commit a CRLF file, then `git ls-files --eol` shows `i/lf` |

## Error Handling

There is no runtime error handling. Failure modes of the change itself:

| Risk | Handling |
| --- | --- |
| A new linter finds more issues than the dry run showed | The implementation task runs `make lint` after each fix and repeats until 0 findings; real defects are fixed, false positives get a single-line `//nolint` with a reason |
| `.gitattributes` shows existing files as modified | Check `git ls-files --eol` and the renormalize dry run first; if a file would change, stop and report it rather than committing a mixed change |
| The deliberate lint defect is left behind | The defect is added in a temporary file or reverted with `git checkout -- <file>`; `git status` and `git diff` are checked afterwards |
| `go run golangci-lint@...` cannot download the linter (offline) | Same as today for `make lint`; not specific to this task |
| `make ci` needs Node for `api-check` | Documented in `tech.md`; report if Node is unavailable and run the other steps separately |

## Testing Strategy

Property-based testing does not apply. The work is configuration files plus behaviour-neutral edits to test code, and each acceptance scenario is a single command with a fixed expected result. The Correctness Properties section is therefore omitted. Verification is by running commands, recorded as manual test cases in `docs/test/`, because AGENTS.md rule 3 (automated test names the test case) applies to code tests and the existing Go tests are not changed in meaning.

| Test case | Type | Priority | Steps (run in `backend/` unless stated) | Expected |
| --- | --- | --- | --- | --- |
| TC-LINT-01 Clean code passes lint | Positive | High | `make lint`; `make fmt`; `git status --short` | Exit 0 and no findings; `fmt` changes no file |
| TC-LINT-02 Lint catches a problem | Negative | High | Add a call that ignores an `error` result in a handler file, run `make lint`, revert the change, run `make lint` again | First run exits non-zero and names errcheck; after revert exit 0 and `git diff` shows no leftover |
| TC-LINT-03 Developer commands | Positive | High | `make ci` | Exit 0; steps run in the order tidy, lint, test, vuln, build, api-check |
| TC-LINT-04 Line endings | Boundary | Medium | In a temporary directory with the `.gitattributes` copied in: `git init`, write a file with CRLF, `git add`, `git ls-files --eol` | Index shows `i/lf` |

Additional checks run once:

- `go test -race ./...` after the test-file edits, confirming all existing tests still pass.
- `git ls-files --eol` before and after adding `.gitattributes`: no tracked file changes.
- Editor_Config is not machine-enforced. Its content is checked by reading the file against Requirement 6.

## Open items

None. The only judgement call, whether to add a separate format check, is decided above: `make lint` already covers it.
