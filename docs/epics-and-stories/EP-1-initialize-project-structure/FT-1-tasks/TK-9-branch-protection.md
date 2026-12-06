# TK-9 Make backend-pr a required check on main

| Field | Value |
| --- | --- |
| Issue | [#30](https://github.com/vietvuh/hello-software-testing/issues/30) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-06 |
| Depends on | TK-8 (merged and run at least once) |
| Owner | Repo admin (Viet) |
| Estimate | S |

## Description

Workflows cannot block merges by themselves. In GitHub, add a branch protection rule or
ruleset on `main`: require a pull request, require the `backend-pr` status check to pass,
and block force pushes. Record the settings in `backend/README.md`.

## Acceptance criteria

```gherkin
Scenario: Failing check blocks the merge
  Given a PR to main whose backend-pr check failed
  Then the Merge button is disabled

Scenario: Direct push is blocked
  When someone pushes directly to main
  Then GitHub rejects the push
```
