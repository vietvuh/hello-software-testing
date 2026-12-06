# TK-6 Lint configuration and developer commands

| Field | Value |
| --- | --- |
| Issue | [#27](https://github.com/vietvuh/hello-software-testing/issues/27) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-06 |
| Depends on | TK-3 |
| Estimate | S |

## Description

Per the design reference [backend-techstack-and-layout.md](../../../references/backend-techstack-and-layout.md) §6 to §7:

- `backend/.golangci.yml` (golangci-lint v2) with the reference linter set (govet,
  staticcheck, errcheck, ineffassign, unused, errorlint, bodyclose, noctx, contextcheck,
  gosec, revive, misspell) and gofumpt + goimports formatters.
- `backend/.editorconfig` and a root `.gitattributes` (`* text=auto eol=lf`): Unix line
  endings, Go files keep tabs (gofmt requires them) shown as 2 columns; YAML, JSON and
  Markdown use 2 spaces.
- `backend/Makefile` targets: `fmt`, `lint`, `test` (race + coverage), `vuln`
  (govulncheck), `tidy` (`go mod tidy -diff`), `build`, `ci` (tidy, lint, test, vuln,
  build), plus `api-lint` and `api-docs` (TK-2) and `docker-build`.

## Acceptance criteria

```gherkin
Scenario: Clean code passes lint
  When I run "golangci-lint run" in backend/
  Then it reports no issues

Scenario: Lint catches a problem
  Given I add an unchecked error return to a handler
  When I run the linter
  Then it reports the issue and exits non-zero

Scenario: Developer commands
  When I run "make ci" in backend/
  Then it runs tidy, lint, test, vuln and build, the same steps CI runs

Scenario: Line endings
  Given a file is committed from Windows with CRLF
  Then git stores it with LF
```
