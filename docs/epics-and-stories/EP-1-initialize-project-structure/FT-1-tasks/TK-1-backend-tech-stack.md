# TK-1 Define the backend tech stack in detail

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-01, REQ-DEL-04 |
| Depends on | — |
| Estimate | S |

## Description

Write `backend/README.md` with the backend's tech stack, versions and conventions, following
the design reference [backend-techstack-and-layout.md](../../../references/backend-techstack-and-layout.md) §2, and keep
`.kiro/steering/tech.md` consistent with it. Agreed stack:

| Concern | Choice |
| --- | --- |
| Language | Go latest stable (1.27+), pinned with `go` and `toolchain` in `go.mod` |
| Web framework | Echo v5 (DEC-09; the reference says v4) |
| Dev tools | Go modules with the `tool` directive (govulncheck, mockgen) |
| Config | Environment variables (`caarlos0/env` or `os.Getenv`) into a typed struct |
| Logging | `log/slog`, JSON handler |
| JWT validation | One library behind `internal/auth` (chosen in FT-9) |
| Testing | `testing`, `net/http/httptest`, testify; mocks via `go.uber.org/mock` only for real interfaces |
| Lint and format | golangci-lint v2, with gofumpt and goimports formatters |
| Line endings and indentation | `.gitattributes` (LF) and `.editorconfig` (tabs shown as 2 columns) |
| Vulnerability scan | govulncheck |
| API spec | OpenAPI 3.1 in `backend/api-spec/` (TK-2) |
| Build | `CGO_ENABLED=0` static binary, multi-stage Docker, distroless `static:nonroot` |
| Task runner | Makefile |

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
  And any difference from the design reference is listed with the decision behind it
```
