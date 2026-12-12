# Requirements Document

## Introduction

TK-6 adds the lint and formatting configuration and the line-ending rules of the backend, and
confirms that the developer commands in `backend/Makefile` do what the story says (REQ-DEL-06).
The Makefile already has `run`, `tidy`, `fmt`, `lint`, `test`, `vuln`, `build`, `api-lint`,
`api-docs`, `api-check` and `ci`. Three files are missing: `backend/.golangci.yml`,
`backend/.editorconfig` and the root `.gitattributes`. Without `.golangci.yml`, `make lint`
runs golangci-lint with its defaults, so most of the linters named in the story (errorlint,
bodyclose, noctx, contextcheck, gosec, revive, misspell) and both formatters are not active.

Scope is `backend/` plus the root `.gitattributes`, which AGENTS.md lists as an allowed
exception. TK-3 (server scaffold) is in place. The `docker-build` target named in the backlog
text belongs to TK-7 (`backend/design/tech.md`) and is out of scope here.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md`,
`docs/references/backend-techstack-and-layout.md` §6 to §7, `backend/design/tech.md`,
`backend/design/design.md`, `AGENTS.md`.

## Glossary

- **Backend**: The Go + Echo service in `backend/`, module `github.com/vietvuh/hello-software-testing/backend`.
- **Lint_Config**: The file `backend/.golangci.yml`, in golangci-lint v2 format.
- **Linter_Set**: The linters govet, staticcheck, errcheck, ineffassign, unused, errorlint, bodyclose, noctx, contextcheck, gosec, revive and misspell.
- **Formatter_Set**: The formatters gofumpt and goimports.
- **Local_Prefix**: The import path prefix `github.com/vietvuh/hello-software-testing/backend`, which goimports places in its own import group.
- **Editor_Config**: The file `backend/.editorconfig`.
- **Git_Attributes**: The file `.gitattributes` in the repository root.
- **Lint_Command**: The command `make lint`, which runs `golangci-lint run` in `backend/`, pinned to the version in `GOLANGCI_LINT_VERSION`.
- **Format_Command**: The command `make fmt`, which runs `golangci-lint fmt` in `backend/`.
- **CI_Command**: The command `make ci`, which runs the targets `tidy`, `lint`, `test`, `vuln`, `build` and `api-check`.
- **Finding**: One issue reported by the Lint_Command.
- **Blanket_Disable**: A configuration entry that switches off a linter, or excludes a whole path or rule, for the entire Backend.

## Requirements

### Requirement 1: Lint configuration

**User Story:** As a backend developer, I want one lint configuration that enables the agreed linters, so that every developer and the CI pipeline apply the same checks.

#### Acceptance Criteria

1. THE Backend SHALL contain the Lint_Config at `backend/.golangci.yml`.
2. THE Lint_Config SHALL declare `version: "2"`.
3. THE Lint_Config SHALL enable every linter of the Linter_Set.
4. THE Lint_Config SHALL enable every formatter of the Formatter_Set.
5. THE Lint_Config SHALL set the goimports Local_Prefix to `github.com/vietvuh/hello-software-testing/backend`.
6. THE Lint_Config SHALL contain no Blanket_Disable.

### Requirement 2: Clean code passes lint

**User Story:** As a backend developer, I want the existing code to pass the configured linters, so that the lint check is a usable gate from the first day.

#### Acceptance Criteria

1. WHEN the Lint_Command runs in `backend/`, THE Backend SHALL produce zero Findings and exit with status 0.
2. WHEN the Format_Command runs in `backend/` on the committed code, THE Backend SHALL leave every file unchanged.
3. IF a Finding in existing code is a false positive, THEN THE Backend SHALL suppress it with a `//nolint:<linter>` comment on the affected line that states the reason.
4. WHERE a Finding in existing code is a real defect, THE Backend SHALL fix the code instead of suppressing the Finding.
5. THE Backend SHALL keep every change to existing code made for Requirement 2 free of behaviour changes, so that all existing tests pass unchanged in meaning.

### Requirement 3: Lint catches a problem

**User Story:** As a reviewer, I want the linter to fail on a real defect, so that I can trust a green lint check.

#### Acceptance Criteria

1. IF a handler contains a call that discards a returned `error`, THEN THE Lint_Command SHALL report an errcheck Finding and exit with a non-zero status.
2. IF a Go file is not formatted according to the Formatter_Set, THEN THE Lint_Command SHALL report a Finding for that file and exit with a non-zero status.
3. WHEN the deliberate defect of criterion 3.1 or 3.2 is removed, THE Lint_Command SHALL exit with status 0 again.

### Requirement 4: Developer commands

**User Story:** As a backend developer, I want the same short commands locally and in CI, so that "works on my machine" and "passes CI" mean the same thing.

#### Acceptance Criteria

1. THE Makefile SHALL provide the targets `fmt`, `lint`, `test`, `vuln`, `tidy`, `build`, `ci`, `api-lint` and `api-docs`.
2. THE `test` target SHALL run the Go tests with the race detector and write the coverage profile `coverage.out`.
3. THE `vuln` target SHALL run govulncheck on all packages.
4. THE `tidy` target SHALL fail when `go.mod` or `go.sum` is not tidy.
5. THE CI_Command SHALL run the targets `tidy`, `lint`, `test`, `vuln`, `build` and `api-check`, in that order.
6. WHEN the CI_Command runs in `backend/` on the committed code, THE Backend SHALL exit with status 0.
7. THE Makefile SHALL leave the `docker-build` target to TK-7.

### Requirement 5: Format check inside the lint step

**User Story:** As a maintainer, I want unformatted code to fail the CI pipeline, so that formatting never needs a review comment.

#### Acceptance Criteria

1. THE Lint_Command SHALL report unformatted code as a Finding, because the Lint_Config enables the Formatter_Set.
2. THE CI_Command SHALL contain no separate format-check target.
3. THE backend design documents SHALL state that the format check is part of the lint step.

### Requirement 6: Editor configuration

**User Story:** As a contributor on any operating system, I want my editor to follow the repository's whitespace rules, so that my changes do not add formatting noise.

#### Acceptance Criteria

1. THE Backend SHALL contain the Editor_Config at `backend/.editorconfig` with `root = true`.
2. THE Editor_Config SHALL set `end_of_line = lf`, `insert_final_newline = true` and `charset = utf-8` for all files.
3. THE Editor_Config SHALL set `indent_style = tab`, `indent_size = 2` and `tab_width = 2` for files matching `*.go`.
4. THE Editor_Config SHALL set `indent_style = tab` for the `Makefile`.
5. THE Editor_Config SHALL set `indent_style = space` and `indent_size = 2` for files matching `*.{yml,yaml,json,md}`.

### Requirement 7: Line endings in Git

**User Story:** As a contributor on Windows, I want Git to store my files with Unix line endings, so that diffs and formatters behave the same on every machine.

#### Acceptance Criteria

1. THE repository SHALL contain the Git_Attributes at the repository root with the rule `* text=auto eol=lf`.
2. WHEN a text file with CRLF line endings is added to Git, THE repository SHALL store the file in the index with LF line endings.
3. WHEN the Git_Attributes is added, THE repository SHALL leave the content of every tracked file unchanged, so that no file shows a modification caused by the new rule.

### Requirement 8: Traceability and documentation

**User Story:** As a lecturer, I want the chain from requirement to check visible, so that students can trace TK-6 to the commands that verify it.

#### Acceptance Criteria

1. THE `docs/test/` folder SHALL hold test cases `TC-LINT-01` to `TC-LINT-04`, one per acceptance scenario of the TK-6 task document, each with story link, preconditions, test data, steps, expected result, type and priority.
2. THE TK-6 task document SHALL list, for each acceptance scenario, the command or test case that verifies it.
3. THE TK-6 task document and the TK-6 row of the table in `FT-1-backend-application-layout.md` SHALL show the status "In review".
4. THE backend design documents SHALL match the delivered files, commands and CI description.
5. THE `docker-build` text in the TK-6 task document SHALL state that the target is delivered by TK-7.
