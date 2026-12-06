# TK-1 Define the backend tech stack in detail

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-01, REQ-DEL-04 |
| Depends on | — |
| Estimate | S |

## Description

Write `backend/README.md` with the backend's tech stack, versions and conventions, and keep
`.kiro/steering/tech.md` consistent with it. Proposed stack (to confirm, see OQ-14):

| Concern | Choice |
| --- | --- |
| Language | Go, latest stable (1.27 at time of writing), pinned in `go.mod` |
| Web framework | Echo **v5** (current stable major; steering currently says v4) |
| Config | Environment variables, small typed config struct, no framework |
| Logging | Standard library `log/slog`, JSON output, request logging middleware |
| JWT / JWKS | A maintained JWKS-aware JWT library (e.g. `lestrrat-go/jwx`), chosen in FT-9 |
| Testing | `go test`, table-driven tests, `net/http/httptest`; optional `testify` for asserts |
| Lint | `golangci-lint` with a committed `.golangci.yml` |
| API spec | OpenAPI 3.1 in `backend/api-spec/` |
| Build | Multi-stage Docker, static binary, distroless non-root runtime |

The README also covers: folder layout, how to run, test and lint locally, environment
variables, and links to the OpenAPI spec.

## Acceptance criteria

```gherkin
Scenario: Stack is documented
  Given backend/README.md exists
  Then it lists language, framework, config, logging, testing, lint, API spec and build
    choices with versions
  And it explains how to run, test and lint locally

Scenario: Steering is consistent
  Given backend/README.md and .kiro/steering/tech.md
  Then they name the same Go and Echo versions and tools
```
