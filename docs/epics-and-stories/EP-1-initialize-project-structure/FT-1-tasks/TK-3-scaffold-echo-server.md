# TK-3 Scaffold the Go module and Echo server

| Field | Value |
| --- | --- |
| Issue | [#24](https://github.com/vietvuh/hello-software-testing/issues/24) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | In review |
| Requirements | REQ-CON-01 |
| Depends on | TK-1 |
| Estimate | M |

## Description

Create the backend skeleton following [backend/design/design.md](../../../../backend/design/design.md):

```text
backend/
  go.mod                      module github.com/vietvuh/hello-software-testing/backend
  cmd/backend/main.go         load config, wire validator -> handlers -> server, graceful shutdown
  internal/config/            env -> struct: PORT (default 8000), APP_NAME,
                              CORS_ALLOWED_ORIGINS, AUTH0_DOMAIN, AUTH0_AUDIENCE (FT-9)
  internal/server/            server.go (Echo, middleware, HTTPErrorHandler),
                              routes.go (all /backend/v0 routes), server_test.go
  internal/handler/           one file per endpoint + tests
  internal/auth/              placeholder for FT-9 (middleware, validator interface)
  internal/apierror/          shared error body and codes (TK-4)
  api/                        openapi.yaml + generated README.md (TK-2)
```

Design rules from the reference: `internal/` not `pkg/`, flat packages by role, no globals,
explicit wiring in `main.go`, graceful shutdown with `signal.NotifyContext` and
`e.Shutdown(ctx)`. Middleware: recover, request ID, `slog` request logging, CORS.

Graceful shutdown on SIGINT/SIGTERM with a timeout. No business endpoints yet beyond the
sample in TK-5.

## Acceptance criteria

```gherkin
Scenario: Server starts on the default port
  Given no PORT variable is set
  When I run "go run ./cmd/backend" in backend/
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
