# TK-1 Define the backend tech stack in detail

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-01, REQ-DEL-04 |
| Depends on | — |
| Estimate | S |

## Description

The stack is now defined in [backend/design/tech.md](../../../../backend/design/tech.md), with
[backend/README.md](../../../../backend/README.md) as the entry point. This task confirms it when
the code starts: pin the exact Go toolchain, Echo v5 release and tool versions in `go.mod`,
choose the JWT library (with FT-9), and update `backend/design/tech.md` and
`.kiro/steering/tech.md` if anything changes.

## Acceptance criteria

```gherkin
Scenario: Stack is documented and pinned
  Given backend/design/tech.md and backend/go.mod
  Then every tool and library in tech.md has the version pinned in go.mod or the Makefile
  And backend/README.md explains how to run, test and lint locally

Scenario: Steering is consistent
  Given backend/design/tech.md and .kiro/steering/tech.md
  Then they name the same Go and Echo versions and tools
```
