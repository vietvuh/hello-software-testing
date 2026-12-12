# Implementation Plan: TK-3 Scaffold the Go module and Echo server

Source: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-3-scaffold-echo-server.md`.
Design: `backend/design/design.md`. Work only inside `backend/`.

## Overview

Scaffold the Go module, config, Echo server and graceful shutdown.

## Tasks

- [x] 1. Add the config package
  - Create `backend/internal/config/config.go` reading PORT (default 8000), APP_NAME, CORS_ALLOWED_ORIGINS (default `http://localhost:3000`), AUTH0_DOMAIN, AUTH0_AUDIENCE from the environment
  - Invalid PORT (for example `abc`) returns a clear error
  - Add table-driven tests in `config_test.go`
  - _Requirements: REQ-CON-01_

- [x] 2. Add the server skeleton
  - Create `backend/internal/server/server.go` with Echo v5, middleware (recover, request ID, `slog` request logging, CORS) and a default HTTPErrorHandler hook
  - Create `routes.go` with `/backend/v0` group registration and `server_test.go`
  - Create placeholder packages `internal/handler`, `internal/auth`, `internal/apierror` with doc comments only (real content in TK-4, TK-5, FT-9)
  - _Requirements: REQ-CON-01_

- [x] 3. Wire main.go with graceful shutdown
  - Replace the placeholder in `backend/cmd/backend/main.go`: load config, build server, `signal.NotifyContext` for SIGINT and SIGTERM, shutdown with a timeout
  - Invalid config exits non-zero with a clear message on stderr
  - _Requirements: REQ-CON-01_

- [x] 4. Verify
  - Run `go build ./...`, `go vet ./...`, `go test -race ./...` and `make lint` in `backend/`
  - Check default port 8000, PORT=9000, PORT=abc fails fast, SIGTERM exits cleanly
  - Keep `go.mod` tidy (`go mod tidy`)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3"] },
    { "id": 2, "tasks": ["4"] }
  ]
}
```

## Notes

- Tasks 1 and 2 touch different packages, task 3 needs both.
