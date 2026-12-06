# TK-8 backend-pr workflow (unit tests and lint on pull requests)

| Field | Value |
| --- | --- |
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
- When changed: `actions/setup-go` (version from `go.mod`, module cache),
  `go test -race -coverprofile ./...`, `golangci-lint` (official action, pinned version),
  OpenAPI lint (TK-2), upload coverage as an artifact.
- Least-privilege `permissions: contents: read`; pin action versions.

## Acceptance criteria

```gherkin
Scenario: Backend change with passing checks
  Given a PR to main changes backend/
  When backend-pr runs
  Then tests, lint and OpenAPI lint run and the "backend-pr" check passes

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
