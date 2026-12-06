# TK-23 Dependency updates for the frontend

| Field | Value |
| --- | --- |
| Issue | [#44](https://github.com/vietvuh/hello-software-testing/issues/44) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-NFR-02 |
| Depends on | TK-12, TK-19 |
| Estimate | S |

## Description

Add `.github/dependabot.yml` (shared repo file, AGENTS.md exception) with update entries
for npm in `/frontend`, Docker in `/frontend`, and GitHub Actions; weekly, grouped minor
and patch updates. Backend Go modules can be added by a backend task later.

## Acceptance criteria

```gherkin
Scenario: Dependabot configured
  Given .github/dependabot.yml is on main
  Then GitHub shows Dependabot version updates for /frontend (npm, docker) and Actions

Scenario: Update PRs pass checks
  When Dependabot opens a frontend update PR
  Then frontend-pr runs on it like any other PR
```
