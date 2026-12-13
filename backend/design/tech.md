# Backend: tech stack

Source of truth for the backend's technology choices. Decisions referenced are in
[docs/requirements/decisions.md](../../docs/requirements/decisions.md).

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Language | Go 1.27.5, pinned by the `go` line in `go.mod` | Same version locally and in CI; Go downloads it automatically when the local one is older |
| Web framework | Echo v5, v5.4.7 | Current stable major (DEC-09); requires Go 1.25+ |
| Dev tools | Go modules with the `tool` directive: govulncheck v1.10.0, mockgen (`go.uber.org/mock`) v0.6.0 | No extra installer |
| Config | Environment variables into a typed struct (`os.LookupEnv`), with an optional `.env` file read by `github.com/joho/godotenv` v1.5.1 (DEC-23) | Twelve-factor; fits container platforms; no shell step locally |
| Logging | `log/slog` with the JSON handler | Standard library, structured |
| JWT verification | `github.com/lestrrat-go/jwx/v3` v3.5.1, only inside `internal/auth` (TK-56) | One module for keys and tokens; skew and clock are options. No OIDC client is needed: the backend runs no login flow |
| Unit testing | `testing`, `net/http/httptest`, testify v1.12.1 | Full router in-process |
| Mocks | `go.uber.org/mock` v0.6.0 via `go tool mockgen`, only for real interfaces | Avoid over-mocking |
| Lint and static analysis | golangci-lint v2.15.0, pinned in the Makefile (`GOLANGCI_LINT_VERSION`) and run with `go run`; no install needed | One tool, one config |
| Formatting | gofumpt and goimports (through golangci-lint) | Stricter than plain gofmt |
| Line endings and indentation | `.gitattributes` (LF), `.editorconfig` (tabs shown as 2 columns) | REQ-CON-07 |
| Vulnerability scan | govulncheck | Official, low noise |
| API contract | OpenAPI 3.1 in `api/openapi.yaml`, Markdown in `api/README.md` (generated) | DEC-12 |
| OpenAPI lint | Redocly CLI 2.90.0, pinned in the Makefile (`REDOCLY_VERSION`), run with `npx`; rules in `api/redocly.yaml` (includes "every response has an example") | Needs Node and npm; no repo-level Node project |
| API Markdown generator | `cmd/apidocs`, a small Go program using `text/template` | Deterministic output (LF, no timestamps), pinned by living in the repo |
| YAML parsing | `go.yaml.in/yaml/v3` v3.0.6 (`require` in `go.mod`) | Used only by `cmd/apidocs` and its contract test |
| Build | `CGO_ENABLED=0` static binary, multi-stage Docker, `gcr.io/distroless/static:nonroot` | Small image, few CVEs |
| Task runner | Makefile | Same commands locally and in CI |
| CI | GitHub Actions: `backend-pr`, `backend-build` | REQ-DEL-04, 06, 07 |
| Registry | `ghcr.io/vietvuh/hello-software-testing/be` | REQ-DEL-02 |

## Version pinning

| What | Where pinned | Status |
| --- | --- | --- |
| Go 1.27.5 | `go` line in `go.mod` | Pinned (TK-1) |
| govulncheck v1.10.0, mockgen v0.6.0 | `tool` directive in `go.mod` | Pinned (TK-1) |
| golangci-lint v2.15.0 | `GOLANGCI_LINT_VERSION` in `Makefile` | Pinned (TK-1) |
| Redocly CLI 2.90.0 | `REDOCLY_VERSION` in `Makefile` | Pinned (TK-2) |
| `go.yaml.in/yaml/v3` v3.0.6 | `require` in `go.mod` | Pinned (TK-2) |
| godotenv v1.5.1 | `require` in `go.mod` | Added in TK-31 |
| Echo v5.4.7, testify v1.12.1 | `require` in `go.mod` | Added by `go get` in TK-3 (`go mod tidy` drops unused modules, so they cannot be pinned before code imports them) |
| `lestrrat-go/jwx/v3` v3.5.1 | `require` in `go.mod` | Added in TK-56 |
| Config library | none | `os.LookupEnv` (TK-3) |

Module path: `github.com/vietvuh/hello-software-testing/backend`. Versions checked on 2026-12-06
against go.dev and the Go module proxy.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8000` | Listen port |
| `APP_NAME` | `Hello Software Testing` (DEC-27) | Name in the `/hello` message |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Frontend origin(s), comma separated, each `scheme://host[:port]`; wildcards rejected (DEC-26) |
| `AUTH0_DOMAIN` | required | Auth0 tenant host name, without scheme or path; issuer and JWKS URL derive from it |
| `AUTH0_AUDIENCE` | required | API identifier the access token must target |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |

Placeholders only in `.env.example`; real values in an untracked `.env` or CI secrets.

At start-up the backend reads `.env` from the working directory (REQ-APP-24, DEC-23). A variable
already set in the environment wins, and a missing file is not an error. An unreadable or
malformed file, or an invalid value, stops the start-up with a message and exit code 1. A parse
error does not quote the file, because it may hold secrets.

## Commands

| Command | Does |
| --- | --- |
| `make fmt` | Format (gofumpt, goimports) |
| `make lint` | golangci-lint |
| `make test` | `go test -race -coverprofile=coverage.out ./...` |
| `make vuln` | govulncheck |
| `make tidy` | `go mod tidy -diff` (fails if go.mod/go.sum are untidy) |
| `make run` | `go run ./cmd/backend` |
| `make build` | Static binary to `bin/backend` |
| `make ci` | tidy, lint, test, vuln, build, api-check |
| `make api-lint` | Redocly lint of `api/openapi.yaml` (needs Node) |
| `make api-docs` | Regenerate `api/README.md` from the spec with `cmd/apidocs` |
| `make api-check` | `api-lint`, then fail if `api/README.md` differs from regenerated output (prints "run 'make api-docs'"); leaves the working tree unchanged |
| `make docker-build` | Build the image locally as `hello-be:latest`. `IMAGE_TAG` (default `latest`) and `IMAGE_NAME` (default `hello-be`) set the tag and name; an invalid tag fails before the build. Needs a Docker daemon and is not part of `make ci` |

## CI pipeline

`backend-pr` (pull requests to `main`, required check, always reports): tidy → lint (includes the
format check: gofumpt and goimports are enabled in `.golangci.yml`, so unformatted code is a
lint finding) → test (race, coverage) → govulncheck → build → OpenAPI lint and Markdown-in-sync check.
`backend-build` (push to `main`, `backend/**`): build and push the image with SHA and
`latest` tags. Details: TK-8, TK-10.
