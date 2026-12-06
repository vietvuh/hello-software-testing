# TK-6 Lint configuration and developer commands

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-06 |
| Depends on | TK-3 |
| Estimate | S |

## Description

- `backend/.golangci.yml` enabling a sensible linter set (e.g. `govet`, `staticcheck`,
  `errcheck`, `ineffassign`, `unused`, `gosec`, `revive`, `gofmt`/`goimports`).
- `backend/Makefile` (works on Windows via WSL or Git Bash; also document plain commands):
  `run`, `test` (race + coverage), `lint`, `api-lint`, `docker-build`.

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
  When I run "make test" and "make lint" in backend/
  Then they run the same commands CI runs
```
