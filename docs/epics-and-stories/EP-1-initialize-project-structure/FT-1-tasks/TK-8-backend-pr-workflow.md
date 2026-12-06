# TK-8 backend-pr workflow (unit tests and lint on pull requests)

| Field | Value |
| --- | --- |
| Issue | [#29](https://github.com/vietvuh/hello-software-testing/issues/29) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-04, REQ-DEL-06 |
| Depends on | TK-5, TK-6 |
| Estimate | M |

## Description

`.github/workflows/backend-pr.yml`, on `pull_request` to `main`:

- Detect whether `backend/**` changed. **Gotcha:** a workflow skipped by a `paths` filter
  never reports, so a required check would block unrelated PRs. Use a workflow that always
  runs with a change-detection step (e.g. `dorny/paths-filter`) and a final summary job
  named `backend-pr` that passes when backend is unchanged.
- When changed, steps in the reference order (fail fast): `actions/setup-go` (version
  from `go.mod`, module cache) → tidy check → format check → golangci-lint v2 (official
  action, pinned) → `go test -race` with coverage → govulncheck → build. Plus OpenAPI lint
  and the Markdown-in-sync check (TK-2). Upload coverage as an artifact.
- Least-privilege `permissions: contents: read`; pin action versions.

## Acceptance criteria

```gherkin
Scenario: Backend change with passing checks
  Given a PR to main changes backend/
  When backend-pr runs
  Then tidy, format, lint, tests, vulnerability scan, build and the API spec checks run
  And the "backend-pr" check passes

Scenario: Failing unit test
  Given a PR to main changes backend/ and breaks a unit test
  Then the "backend-pr" check fails

Scenario: Lint error
  Given a PR to main changes backend/ and adds a lint issue
  Then the "backend-pr" check fails

Scenario: Change outside backend
  Given a PR to main changes only frontend/ or docs/
  Then the "backend-pr" check passes without running tests
```
