# TK-21 Make frontend-pr a required check on main

| Field | Value |
| --- | --- |
| Issue | [#42](https://github.com/vietvuh/hello-software-testing/issues/42) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-08 |
| Depends on | TK-20 (merged and run at least once), FT-1 TK-9 |
| Owner | Repo admin (Viet) |
| Estimate | S |

## Description

Add `frontend-pr` as a required status check to the `main` branch rule or ruleset created
in FT-1 TK-9 (require PR, block force pushes). Record it in `frontend/README.md`.

## Acceptance criteria

```gherkin
Scenario: Failing check blocks the merge
  Given a PR to main whose frontend-pr check failed
  Then the Merge button is disabled

Scenario: Unrelated PR is not blocked
  Given a PR that changes only backend/
  Then frontend-pr reports success and does not block the merge
```
