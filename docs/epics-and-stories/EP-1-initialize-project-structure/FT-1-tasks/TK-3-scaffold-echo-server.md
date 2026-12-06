# TK-3 Scaffold the Go module and Echo server

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-01 |
| Depends on | TK-1 |
| Estimate | M |

## Description

Create the backend skeleton:

```text
backend/
  go.mod                      module github.com/vietvuh/hello-software-testing/backend
  cmd/server/main.go          entry point: load config, build server, start, graceful shutdown
  internal/config/            typed config from env: PORT (default 8000), APP_NAME,
                              CORS_ALLOWED_ORIGINS, AUTH0_DOMAIN, AUTH0_AUDIENCE (later)
  internal/server/            Echo instance, middleware (recover, request ID, slog logger,
                              CORS), route group /backend/v0
  internal/handler/           HTTP handlers, one file per resource
  api-spec/                   OpenAPI (TK-2)
```

Graceful shutdown on SIGINT/SIGTERM with a timeout. No business endpoints yet beyond the
sample in TK-5.

## Acceptance criteria

```gherkin
Scenario: Server starts on the default port
  Given no PORT variable is set
  When I run "go run ./cmd/server" in backend/
  Then the server listens on port 8000

Scenario: Port is configurable
  Given PORT=9000
  When the server starts
  Then it listens on port 9000

Scenario: Invalid configuration fails fast
  Given PORT=abc
  When the server starts
  Then it exits with a non-zero code and a clear error message

Scenario: Graceful shutdown
  Given the server is running
  When it receives SIGTERM
  Then it stops accepting requests and exits within the shutdown timeout

Scenario: Builds and vets cleanly
  When I run "go build ./..." and "go vet ./..."
  Then both succeed
```
