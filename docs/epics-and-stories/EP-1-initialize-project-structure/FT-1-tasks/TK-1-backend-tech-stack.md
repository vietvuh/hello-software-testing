# TK-1 Define the backend tech stack in detail

| Field | Value |
| --- | --- |
| Issue | [#22](https://github.com/vietvuh/hello-software-testing/issues/22) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | In progress |
| Requirements | REQ-CON-01, REQ-DEL-04 |
| Depends on | — (guide verification after TK-3 to TK-7) |
| Estimate | S |

## Description

The stack is now defined in [backend/design/tech.md](../../../../backend/design/tech.md), with
[backend/README.md](../../../../backend/README.md) as the entry point. This task confirms it when
the code starts: pin the exact Go toolchain, Echo v5 release and tool versions in `go.mod`,
choose the JWT library (with FT-9), verify the "Build and run locally" guide in
[backend/README.md](../../../../backend/README.md) step by step against the real code, and update `backend/design/tech.md` and
`.kiro/steering/tech.md` if anything changes.

## Acceptance criteria

```gherkin
Scenario: Stack is documented and pinned
  Given backend/design/tech.md and backend/go.mod
  Then every tool and library in tech.md has the version pinned in go.mod or the Makefile
  And backend/README.md explains how to run, test and lint locally

Scenario: Local guide works
  Given a fresh clone on Windows (WSL or Git Bash), macOS or Linux with the listed prerequisites
  When I follow every step of "Build and run locally" in backend/README.md
  Then each command succeeds and each curl example returns the documented status and body
    (except /greeting until FT-9 and FT-12 land)
  And any step that differs from the real code is corrected in the README

Scenario: Steering is consistent
  Given backend/design/tech.md and .kiro/steering/tech.md
  Then they name the same Go and Echo versions and tools
```
