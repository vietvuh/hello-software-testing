# Design Document

## Overview

TK-7 packages the Go backend as a small, non-root Docker image. All changes are in `backend/` and `docs/`. No Go source file changes.

| File | Change |
| --- | --- |
| `backend/Dockerfile` | New. Two stages: Go build, distroless runtime |
| `backend/.dockerignore` | New. Deny-list for the build context |
| `backend/.env.example` | Verified against `config.go`; stays as it is unless a check fails |
| `backend/Makefile` | New target `docker-build` with `IMAGE_NAME` and `IMAGE_TAG` |
| `backend/README.md` | Status note, "Run with Docker" section, tagged-build guidance |
| `backend/design/design.md`, `backend/design/tech.md` | Layout and commands table |
| TK-7 task page and the TK-7 row in the FT-1 page | Verification rows, status `Done` |

Sources read: `backend/Makefile`, `backend/go.mod` (`go 1.27.5`), `backend/.env.example`, `backend/internal/config/config.go`, `backend/cmd/backend/main.go`, `backend/README.md`, `backend/design/*.md`, the root `.gitignore`, and the TK-5 design for document conventions.

Facts from the code that shape the design:

- `main.go` handles SIGINT and SIGTERM with `signal.NotifyContext` and a 10 second graceful timeout, so an exec-form entrypoint shuts down cleanly within the 15 seconds of Requirement 3.5.
- `config.Load` reads an optional `.env` from the working directory. A missing file is not an error, so the image needs no `.env` file.
- `config.go` reads `PORT`, `APP_NAME`, `CORS_ALLOWED_ORIGINS`, `AUTH0_DOMAIN` and `AUTH0_AUDIENCE`. It does not read `LOG_LEVEL`, although `.env.example`, the README and `tech.md` list it (see Open items).
- No Go file uses `go:embed`, so the build needs only `go.mod`, `go.sum`, `cmd/` and `internal/`.
- The root `.gitignore` pattern `.env` matches at any depth. `git check-ignore` confirms `backend/.env` and `backend/withenv/.env` are ignored and `backend/.env.example` is tracked (Requirement 6.3).

### Design decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Build image | `golang:1.27.5-alpine` | Official image, same version as the `go` line in `go.mod` (Requirement 1.2). Alpine makes the pull smaller; the binary is static, so libc does not matter |
| Toolchain lock | `ENV GOTOOLCHAIN=local` in the build stage | If `go.mod` is later raised above the image version, the build fails instead of silently downloading another toolchain |
| Runtime image | `gcr.io/distroless/static:nonroot` | Required by the task. No shell, no package manager, user `nonroot` (uid 65532) |
| User | `USER 65532:65532` | A numeric id lets Kubernetes `runAsNonRoot` verify the user. A name cannot be checked that way |
| Context copy | `COPY go.mod go.sum`, then `go mod download`, then `COPY cmd ./cmd` and `COPY internal ./internal` | Module layer survives source edits (Requirement 1.8). Copying named folders keeps stray local folders (`plain/`, `withenv/`) out of the image even if `.dockerignore` is wrong |
| Compile flags | Same as `make build` | One definition of "the binary": `CGO_ENABLED=0 go build -trimpath -ldflags="-s -w"` |
| Entrypoint | `ENTRYPOINT ["/backend"]`, no `CMD` | Exec form: the backend is PID 1 and receives SIGTERM directly |
| Health check | None | Distroless has no shell or curl; the platform probes `/backend/v0/health` (out of scope in the requirements) |
| Image tag | Not in the Dockerfile | Requirement 11.6; the tag is a `docker build -t` argument |
| Tag input | make variables with `?=`, exported to the recipe shell | `?=` keeps a value from the environment and lets the command line win (Requirement 11.3). Passing the value to the shell as `"$$IMAGE_TAG"` avoids quoting problems with odd values |
| Tag validation | `grep -E` in the recipe, before `docker build` | Fails fast with the offending value and needs no Docker daemon to reject a bad tag (Requirement 11.5) |
| Verification | Manual command table, results recorded in the TK-7 page | Requirement 10.7 allows no temporary files, and the checks need a Docker daemon that `make ci` must not require (Requirement 9.5) |

## Architecture

```mermaid
flowchart LR
    subgraph ctx[Build context: backend/ after .dockerignore]
        M[go.mod, go.sum]
        S[cmd/, internal/]
    end
    subgraph build[Build_Stage: golang:1.27.5-alpine]
        D[go mod download] --> C[go build ./cmd/backend]
    end
    subgraph run[Runtime_Stage: distroless static nonroot]
        B["/backend, USER 65532, EXPOSE 8000"]
    end
    M --> D
    S --> C
    C -->|COPY --from=build| B
    MK[make docker-build] -->|docker build -t IMAGE_NAME:IMAGE_TAG| ctx
```

Layer order in the build stage, from least to most often changed: base image, `go.mod` and `go.sum`, module download, source copy, compile. A source edit rebuilds only the last two layers.

## Components and Interfaces

### `backend/Dockerfile`

```dockerfile
# syntax=docker/dockerfile:1

# Build stage: compile a static binary. The Go version matches the go line in go.mod.
FROM golang:1.27.5-alpine AS build
ENV GOTOOLCHAIN=local
WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/backend ./cmd/backend

# Runtime stage: the binary and nothing else.
FROM gcr.io/distroless/static:nonroot AS runtime

LABEL org.opencontainers.image.source="https://github.com/vietvuh/hello-software-testing" \
      org.opencontainers.image.title="hello-software-testing backend" \
      org.opencontainers.image.description="Go + Echo REST API of the hello-software-testing example app" \
      org.opencontainers.image.licenses="Apache-2.0"

COPY --from=build /out/backend /backend

USER 65532:65532
EXPOSE 8000
ENTRYPOINT ["/backend"]
```

Notes:

- The Dockerfile has no `ENV`, `ARG` or `COPY` that carries a value from the Config_Variables (Requirement 6.6). The only `ENV` is `GOTOOLCHAIN=local` in the Build_Stage, which does not reach the runtime image.
- The license value `Apache-2.0` comes from the repository `LICENSE` file.
- `ENTRYPOINT ["/backend"]` uses exec form (Requirement 1.7). The container runs with the working directory `/`, where `config.Load` finds no `.env` and continues with the environment.
- The labels sit in the Runtime_Stage, because only that stage becomes the image (Requirement 2.1).
- `# syntax=docker/dockerfile:1` is optional. Drop it if a builder without network access has to build.

### `backend/.dockerignore`

```text
# Secrets and local settings: everything starting with .env except the example
**/.env*
!.env.example

# Version control, editors, build output
.git
.gitignore
.idea
.vscode
*.swp
bin/
coverage.out

# Docs and files the image build does not use
api/
design/
**/*.md
Dockerfile
.dockerignore
Makefile
.editorconfig
.golangci.yml

# Local scratch folders
plain/
withenv/
```

Rules behind it:

- `**/.env*` with `!.env.example` meets Requirement 6.4 at any depth. `.env.example` may enter the context, but the Dockerfile never copies it, so it is not in the image. The `!` line is kept because Requirement 6.4 says the example is the one exception.
- Requirement 7.2 excludes `api/`, `design/`, Markdown and the Dockerfile "unless the build needs the file". The build needs none of them. Docker reads the Dockerfile and `.dockerignore` from the client regardless of the ignore list, so excluding both is safe.
- `go.mod`, `go.sum`, `cmd/` and `internal/` are not matched by any rule (Requirement 7.3). `cmd/apidocs/testdata/*.md` is excluded by `**/*.md`; the build compiles `./cmd/backend` only.
- Test files inside `cmd/` and `internal/` stay in the context. They are small and excluding `*_test.go` would add a rule for no gain.
- `plain/` and `withenv/` are local experiment folders in the working tree. The explicit `COPY` lines already keep them out; the rule keeps the context small.
- Cache stability (Requirement 7.4): an edit to a Markdown file, `api/`, `design/` or the Makefile does not change the copied inputs, so the compile layer stays cached.

### `backend/Makefile`

Additions at the top, after the existing variables, and a new target:

```make
IMAGE_NAME ?= hello-be
IMAGE_TAG  ?= latest
export IMAGE_NAME IMAGE_TAG

# A Docker tag: letters, digits, _ . -; at most 128 characters; no leading . or -
IMAGE_TAG_PATTERN := ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$$

.PHONY: run tidy fmt lint test vuln build ci api-lint api-docs api-check docker-build

docker-build:
	@printf '%s' "$$IMAGE_TAG" | grep -Eq '$(IMAGE_TAG_PATTERN)' || { \
		echo "invalid IMAGE_TAG '$$IMAGE_TAG': use letters, digits, _ . - (max 128, no leading . or -)" >&2; \
		exit 1; }
	docker build -f Dockerfile -t "$$IMAGE_NAME:$$IMAGE_TAG" .
```

Behaviour:

| Call | Result |
| --- | --- |
| `make docker-build` | `hello-be:latest` |
| `make docker-build IMAGE_TAG=v1.2.3` | `hello-be:v1.2.3` |
| `IMAGE_TAG=abc1234 make docker-build` | `hello-be:abc1234` (environment value used) |
| `IMAGE_TAG=env make docker-build IMAGE_TAG=cli` | `hello-be:cli` (command line wins) |
| `make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=$(git rev-parse --short HEAD)` | Name ready to push |
| `make docker-build IMAGE_TAG=` | Exit 2 from make, message `invalid IMAGE_TAG ''`; no build |
| `make docker-build "IMAGE_TAG=a b"`, `IMAGE_TAG=a:b`, `IMAGE_TAG=-x`, 129-character tag | Same failure, message shows the value |

Details:

- `?=` assigns only when the variable is undefined. An empty value from the environment or the command line is defined, so it is kept and rejected by the pattern (Requirement 11.5). A variable set on the make command line overrides one from the environment (Requirement 11.3).
- `$$` in `IMAGE_TAG_PATTERN` becomes a literal `$` for the shell. The pattern contains no single quote, so wrapping it in single quotes is safe. The tag itself reaches the shell only through the exported variable, so a value with quotes or spaces cannot break the command line.
- The pattern follows Docker's tag grammar: first character a letter, digit or `_`; then up to 127 of letter, digit, `_`, `.`, `-`.
- `IMAGE_NAME` is not pattern-checked. Docker rejects an invalid repository name itself, and a second grammar in the Makefile would duplicate Docker's rules.
- The printed `docker build` command line is not silenced (no `@`), so a reader sees exactly what runs, which suits the teaching goal.
- `docker-build` is not a prerequisite of `ci` (Requirement 9.5). The `ci` line stays `ci: tidy lint test vuln build api-check`.
- The make variable names match the names in `README.md` and `tech.md`.

### `backend/.env.example`

Current content already holds the five Config_Variables, the `CORS_ALLOWED_ORIGINS` rule and the "git-ignored, never commit" note (Requirements 6.1, 6.2, 8.1 to 8.3). TK-7 verifies it with the checks in Verification strategy and edits it only if a check fails. All values are placeholders (`your-tenant.us.auth0.com`, `https://hello-software-testing-api`, `Hello Testing`).

### Documentation updates

| File | Change |
| --- | --- |
| `backend/README.md`, status note | Drop the claim that the Docker steps do not work. Keep the claims that are still true (`make run` and `make build` depend on the FT-1 code that has landed; re-read the note and update it to the real state) |
| `backend/README.md`, "Run with Docker" | Commands below, plus a tag subsection and the tag rules |
| `backend/design/design.md`, layout tree | Add `.dockerignore` next to `Dockerfile`; `.env.example` is already listed |
| `backend/design/tech.md`, commands table | Row becomes ``make docker-build`` "Build the image `hello-be:latest`. Variables: `IMAGE_TAG` (default `latest`), `IMAGE_NAME` (default `hello-be`)"; drop "(added by TK-7)" |
| TK-7 task page | Verification table, size measurement, Docker version, status `Done`, Definition of done item "merged through a PR with green CI" left unticked |
| FT-1 page, TK-7 row | Status `Done` |

"Run with Docker" section outline for the README:

````markdown
### 4. Run with Docker

```bash
make docker-build                         # builds hello-be:latest
docker run --rm -p 8000:8000 --env-file .env hello-be
```

Plain equivalent: `docker build -t hello-be:latest .`

#### Build with a chosen tag

```bash
make docker-build IMAGE_TAG=v1.2.3        # default tag is latest
docker build -t hello-be:v1.2.3 .         # plain equivalent, from backend/
make docker-build IMAGE_TAG=$(git rev-parse --short HEAD)
docker run --rm -p 8000:8000 hello-be:v1.2.3
make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=$(git rev-parse --short HEAD)
```

A tag may hold letters, digits, `_`, `.` and `-`, has at most 128 characters and must not start with `.` or `-`.
An invalid tag stops `make docker-build` before Docker runs.
````

The existing "Or run the published image" block stays.

## Data Models

No runtime data model. The inputs and outputs of the build:

| Name | Kind | Values |
| --- | --- | --- |
| `IMAGE_NAME` | make variable and exported environment variable | Default `hello-be` |
| `IMAGE_TAG` | make variable and exported environment variable | Default `latest`; pattern `^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$` |
| Backend_Image | Docker image | Labels as in the Dockerfile, user `65532:65532`, exposed port `8000/tcp`, entrypoint `["/backend"]`, size under 30,000,000 bytes |

## Error Handling

| Situation | Behaviour |
| --- | --- |
| Invalid or empty `IMAGE_TAG` | Message `invalid IMAGE_TAG '<value>': ...` on stderr, non-zero exit, no `docker build` |
| Docker daemon not running | `docker build` fails with Docker's own error; `make docker-build` returns its exit code |
| `go.mod` raised above the Go version of the build image | `GOTOOLCHAIN=local` makes `go mod download` or `go build` fail with a message naming the required version. Fix: change the image tag in the Dockerfile |
| Invalid configuration at container start | The backend exits with code 1 and prints `backend: invalid configuration: invalid <VARIABLE> ...` (existing behaviour from `main.go` and `config.go`; Requirement 3.6 only verifies it) |
| A real `.env` in `backend/` | Excluded by `.dockerignore` and never copied by the Dockerfile; the image has no `.env` |

## Testing Strategy

Property-based testing does not apply. The work is a Dockerfile, an ignore file, a Makefile target and documents: build configuration with no input space that 100 generated inputs would explore better than a few chosen examples. There is no Correctness Properties section. Verification uses example-based command checks against the built image. The backend unit tests already cover configuration and shutdown behaviour and are not changed.

Per `testing.md`, TK-7 has no API or UI behaviour of its own (the health endpoint is covered by FT-1 functional tests), so it needs no functional test design. The checks below are the manual acceptance verification recorded in the TK-7 page. They need Docker and run from `backend/`.

### Verification checks

| # | Requirement | Command | Expected |
| --- | --- | --- | --- |
| V1 | 3.1, 9.4 | `make docker-build` | Exit 0; `docker image inspect hello-be:latest` succeeds |
| V2 | 3.2 | `docker run -d --name tk7 -p 8000:8000 -e APP_NAME=Hello -e AUTH0_DOMAIN=example.us.auth0.com -e AUTH0_AUDIENCE=https://example hello-be`, then `curl -i localhost:8000/backend/v0/health` | `200`, body `{"status":"UP"}` |
| V3 | 3.3 | Same with `-e PORT=9000 -p 9000:9000` | `200` on port 9000 |
| V4 | 3.4, 8.4 | `docker run -d -p 8000:8000 --env-file .env.example hello-be`, then curl | `200` |
| V5 | 3.5 | `docker stop -t 15 tk7`, then `docker inspect -f '{{.State.ExitCode}}' tk7` | `0`, stop returns in under 15 s |
| V6 | 3.6 | `docker run --rm -e PORT=abc hello-be` | Non-zero exit; stderr names `PORT` |
| V7 | 4.1, 4.2 | `docker image inspect -f '{{.Config.User}}' hello-be` | `65532:65532` |
| V8 | 4.3 | `docker top tk7 -o uid` on the running container from V2 | uid 65532, not 0 |
| V9 | 4.4 | `docker run --read-only -d -p 8000:8000 ... hello-be`, then curl | `200` |
| V10 | 5.1, 5.3 | `docker image inspect -f '{{.Size}}' hello-be` | Under 30000000 (record the value) |
| V11 | 2.1 to 2.3 | `docker image inspect -f '{{json .Config.Labels}}' hello-be` | Four `org.opencontainers.image.*` labels, none empty |
| V12 | 1.6, 1.7 | `docker image inspect -f '{{.Config.ExposedPorts}} {{.Config.Entrypoint}}' hello-be` | `map[8000/tcp:{}] [/backend]` |
| V13 | 6.5 | `docker export $(docker create hello-be) \| tar -t \| grep -E '(^\|/)\.env'` with a `backend/.env` present | No output |
| V14 | 5.2, 1.5 | Same `tar -t` listing | Only the runtime base files and `backend`; no Go toolchain, no `.go` files |
| V15 | 6.7 | `docker history --no-trunc hello-be` | No Config_Variables value |
| V16 | 6.1, 6.2, 8.1 to 8.3 | `grep -E '^(APP_NAME\|PORT\|AUTH0_DOMAIN\|AUTH0_AUDIENCE\|CORS_ALLOWED_ORIGINS)=' .env.example`, and a read of the comments | Five lines; placeholders only; comments present |
| V17 | 6.3 | `git check-ignore -v .env` and `git ls-files .env.example` | `.env` ignored; example tracked |
| V18 | 6.6 | `grep -nE '^(ENV\|ARG)' Dockerfile` | Only `ENV GOTOOLCHAIN=local` |
| V19 | 7.1 to 7.3 | Build with `--progress=plain` and read the `transferring context` size; `touch README.md`, rebuild | Small context; compile step shows `CACHED` |
| V20 | 1.2 | Compare `grep '^go ' go.mod` with the `FROM golang:` tag | Same version |
| V21 | 9.3, 9.5 | `make -n ci \| grep -c docker` and `grep -n PHONY Makefile` | `0`; `docker-build` listed |
| V22 | 11.1, 11.7 | `make docker-build IMAGE_TAG=v1.2.3`, then `docker image inspect hello-be:v1.2.3`; run V2 against that tag | Image exists; health `200` |
| V23 | 11.2 | `make docker-build` | `hello-be:latest` |
| V24 | 11.3 | `IMAGE_TAG=env make docker-build`, then `IMAGE_TAG=env make docker-build IMAGE_TAG=cli` | `hello-be:env`, then `hello-be:cli` |
| V25 | 11.4 | `make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=test` | Image listed under that name; no push |
| V26 | 11.5 | `make docker-build IMAGE_TAG=`, `IMAGE_TAG='a b'`, `IMAGE_TAG=a:b`, `IMAGE_TAG=-x` | Each: non-zero exit, message with the value, no new image |
| V27 | 11.6 | `grep -n 'IMAGE_TAG\|latest' Dockerfile` | No match |
| V28 | 10.7 | `docker image rm` of every tag from V22 to V25, then `docker images hello-be`; `git status` | Only `hello-be:latest` remains; only intended files changed |

V8 uses `docker top` on the running container, because a distroless image has no shell to run `id`.

Result rows go into the TK-7 page as Requirement 10.4 and 11.10 describe: one row per task scenario (builds and runs, non-root, small, no secrets), plus the tag rows (chosen tag, default tag, invalid tag), each with the command, the observed result and `Docker version 29.10.2` (re-read at verification time).

## Open items

| Item | Handling |
| --- | --- |
| Size limit unit | Decimal 30 MB (30,000,000 bytes), as the Glossary states |
| `.dockerignore` excludes `api/`, `design/` and Markdown | Kept as in Requirement 7.2. The build uses none of them |
| `LOG_LEVEL` is in `.env.example`, `README.md` and `tech.md` but `config.go` does not read it | TK-7 changes no Go code (Requirement 10.7), so the line stays and the Config_Variables list in the requirements keeps the five variables the code reads. Raise a separate task to implement or remove `LOG_LEVEL` |
| `golang:1.27.5-alpine` must exist on Docker Hub | Checked by V1 when the image builds. If the tag is missing, switch to `golang:1.27.5` (Debian) with no other change |
| Docker Size in the containerd image store may differ from the classic store | V10 records the Docker version and the value; the limit is checked against the number Docker reports (Image_Size_Limit definition) |
