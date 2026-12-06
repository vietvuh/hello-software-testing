# TK-11 Confirm and pin the frontend tech stack

| Field | Value |
| --- | --- |
| Issue | [#32](https://github.com/vietvuh/hello-software-testing/issues/32) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-02, REQ-NFR-04 |
| Depends on | — (guide verification after TK-12 to TK-19) |
| Estimate | S |

## Description

The stack is defined in [frontend/design/tech.md](../../../../frontend/design/tech.md). When
the code starts, pin exact versions (Node 26 LTS in `.nvmrc`, pnpm in `packageManager`,
React 19, MUI v7+, Vite, Vitest, ESLint 9, `@auth0/auth0-react`), verify the "Build and
run locally" guide in [frontend/README.md](../../../../frontend/README.md) step by step, and
update `frontend/design/tech.md` and `.kiro/steering/tech.md` if anything changes.

## Acceptance criteria

```gherkin
Scenario: Versions are pinned
  Given frontend/package.json, .nvmrc and pnpm-lock.yaml
  Then every tool and library listed in frontend/design/tech.md has an exact version
  And .nvmrc says 26

Scenario: Local guide works
  Given a fresh clone on Windows, macOS or Linux with the listed prerequisites
  When I follow every step of "Build and run locally" in frontend/README.md
  Then each command succeeds and the app opens on http://localhost:3000
  And any step that differs from the real code is corrected in the README

Scenario: Steering is consistent
  Then frontend/design/tech.md and .kiro/steering/tech.md name the same versions
```
