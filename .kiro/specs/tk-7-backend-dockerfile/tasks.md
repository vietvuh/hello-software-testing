# Implementation Plan: TK-7 Backend Dockerfile

## Overview

Check the starting state, then add `backend/Dockerfile` and `backend/.dockerignore`, check `backend/.env.example` against `config.go`, add the `docker-build` target with `IMAGE_NAME`, `IMAGE_TAG` and tag validation to `backend/Makefile`, and update the backend documents. Then build the image and run the 28 verification checks (V1 to V28) from the design, recording the results, update the TK-7 task page and the TK-7 row of the FT-1 page, and finish with a final check. Work stays in `backend/` and `docs/`. No Go source file changes. The design has no Correctness Properties section, so there are no property test tasks; the verification group proves the deliverables with example-based command checks. Run all Docker commands from `backend/`.

## Tasks

- [x] 1. Confirm the starting state
  - [x] 1.1 Check tools and existing files
    - Run `docker version` and `docker info`; if the daemon is not reachable, stop, record the check as not run and ask the user
    - Record the `docker version` client and server version for the verification table
    - Confirm `backend/Dockerfile`, `backend/.dockerignore` and the `docker-build` target do not exist yet (if one exists, read it and adapt the next tasks instead of overwriting)
    - Read `backend/Makefile`, `backend/go.mod` (`go` line), `backend/.env.example`, `backend/internal/config/config.go` and the TK-7 task page `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-7-dockerfile.md`
    - Run `git status` and note files already changed, so that they are not clobbered
    - _Requirements: 1.2, 6.1, 8.1, 10.7_

- [x] 2. Add the Dockerfile and the ignore file
  - [x] 2.1 Create `backend/Dockerfile`
    - Build stage `FROM golang:1.27.5-alpine AS build` (same version as the `go` line in `go.mod`), `ENV GOTOOLCHAIN=local`, `WORKDIR /src`
    - `COPY go.mod go.sum ./`, `RUN go mod download`, then `COPY cmd ./cmd` and `COPY internal ./internal`
    - `RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/backend ./cmd/backend`
    - Runtime stage `FROM gcr.io/distroless/static:nonroot AS runtime` with the four `org.opencontainers.image.*` labels (`source=https://github.com/vietvuh/hello-software-testing`, `title`, `description`, `licenses=Apache-2.0`), `COPY --from=build /out/backend /backend`, `USER 65532:65532`, `EXPOSE 8000`, `ENTRYPOINT ["/backend"]` in exec form, no `CMD`
    - Contain no image tag, no `ARG`, no `ENV` other than `GOTOOLCHAIN=local`, and no value from the Config_Variables; add short comments for each stage
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 4.2, 6.6, 11.6_
  - [x] 2.2 Create `backend/.dockerignore`
    - Exclude `**/.env*` and then re-include `!.env.example`
    - Exclude `.git`, `.gitignore`, `.idea`, `.vscode`, `*.swp`, `bin/`, `coverage.out`
    - Exclude `api/`, `design/`, `**/*.md`, `Dockerfile`, `.dockerignore`, `Makefile`, `.editorconfig`, `.golangci.yml`, `plain/` and `withenv/`
    - Leave `go.mod`, `go.sum`, `cmd/` and `internal/` matched by no rule
    - _Requirements: 6.4, 7.1, 7.2, 7.3, 7.4_

- [x] 3. Check the env example
  - [x] 3.1 Compare `backend/.env.example` with `config.go`
    - Confirm one line each for `APP_NAME`, `PORT`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` and `CORS_ALLOWED_ORIGINS`, placeholder values only (no real tenant, token, password or key), the `CORS_ALLOWED_ORIGINS` rule comment (comma separated `scheme://host[:port]`, no `*`, no trailing slash) and the comment that `.env` is git-ignored and real values never go into git
    - Edit the file only if one of these fails; leave the `LOG_LEVEL` line as it is (design "Open items": `config.go` does not read it, and TK-7 changes no Go code) and mention it in the final report as a candidate for a separate task
    - _Requirements: 6.1, 6.2, 8.1, 8.2, 8.3, 8.5_

- [x] 4. Add the Makefile target
  - [x] 4.1 Add `docker-build` to `backend/Makefile`
    - Add `IMAGE_NAME ?= hello-be`, `IMAGE_TAG ?= latest` and `export IMAGE_NAME IMAGE_TAG` after the existing variables
    - Add `IMAGE_TAG_PATTERN := ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$$` with a one-line comment on the tag rules
    - Add `docker-build` to the `.PHONY` line; keep the `ci` line unchanged, so `make ci` needs no Docker daemon
    - Recipe: first `@printf '%s' "$$IMAGE_TAG" | grep -Eq '$(IMAGE_TAG_PATTERN)' || { echo "invalid IMAGE_TAG '$$IMAGE_TAG': use letters, digits, _ . - (max 128, no leading . or -)" >&2; exit 1; }`, then `docker build -f Dockerfile -t "$$IMAGE_NAME:$$IMAGE_TAG" .` (not silenced)
    - Use tabs in the recipe and match the style of the existing targets
    - _Requirements: 9.1, 9.2, 9.3, 9.5, 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 5. Checkpoint
  - Run `make -n docker-build`, `make -n ci` (no `docker` in the output) and `docker build --check .` if the Docker version supports it; fix findings by changing the files; ensure all checks pass, ask the user if questions arise

- [x] 6. Update the backend documents
  - [x] 6.1 Update `backend/README.md`
    - Rewrite the status note to the real state and drop the statement that the Docker steps do not work yet
    - Rewrite "Run with Docker": `make docker-build`, `docker run --rm -p 8000:8000 --env-file .env hello-be`, and the plain command `docker build -t hello-be:latest .`
    - Add a "Build with a chosen tag" subsection: `make docker-build IMAGE_TAG=<tag>` and the default `latest`, the plain command `docker build -t hello-be:<tag> .`, the short commit SHA example `make docker-build IMAGE_TAG=$(git rev-parse --short HEAD)`, `docker run -p 8000:8000 hello-be:<tag>`, the tag rules (letters, digits, `_`, `.` and `-`; at most 128 characters; no leading `.` or `-`), and the `IMAGE_NAME` example `make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=$(git rev-parse --short HEAD)`
    - Keep the "Or run the published image" block
    - _Requirements: 10.1, 11.8_
  - [x] 6.2 Update `backend/design/design.md` and `backend/design/tech.md`
    - `design.md`: list `Dockerfile`, `.dockerignore` and `.env.example` in the project layout tree
    - `tech.md`: change the `make docker-build` row to describe building `hello-be:latest` with the `IMAGE_TAG` (default `latest`) and `IMAGE_NAME` (default `hello-be`) variables, and drop "added by TK-7"
    - _Requirements: 8.5, 10.2, 10.3, 11.9_

- [x] 7. Verify the image (design checks V1 to V28)
  - [x] 7.1 Static checks and the build (V20, V21, V18, V27, V1, V23)
    - V20: compare `grep '^go ' go.mod` with the `FROM golang:` tag; V21: `make -n ci | grep -c docker` prints `0` and `grep -n PHONY Makefile` lists `docker-build`; V18: `grep -nE '^(ENV|ARG)' Dockerfile` shows only `ENV GOTOOLCHAIN=local`; V27: `grep -n 'IMAGE_TAG\|latest' Dockerfile` has no match
    - V1 and V23: `make docker-build` exits 0 and `docker image inspect hello-be:latest` succeeds; if the base image `golang:1.27.5-alpine` is missing, switch the Dockerfile to `golang:1.27.5` (design "Open items") and rebuild
    - Record every command and result in a scratch list kept in the conversation (create no file in the repository)
    - _Requirements: 1.2, 3.1, 6.6, 9.3, 9.4, 9.5, 11.2, 11.6_
  - [x] 7.2 Run the container (V2, V3, V4, V5, V6, V8, V9)
    - V2: `docker run -d --name tk7 -p 8000:8000 -e APP_NAME=Hello -e AUTH0_DOMAIN=example.us.auth0.com -e AUTH0_AUDIENCE=https://example hello-be`, then `curl -i localhost:8000/backend/v0/health` returns `200` and `{"status":"UP"}`
    - V8: `docker top tk7 -o uid` shows uid `65532`
    - V5: `docker stop -t 15 tk7` returns in under 15 seconds and `docker inspect -f '{{.State.ExitCode}}' tk7` prints `0`; remove the container
    - V3: repeat with `-e PORT=9000 -p 9000:9000`; V4: `--env-file .env.example` (copy of the example) returns `200`; V9: add `--read-only` and get `200`; V6: `docker run --rm -e PORT=abc hello-be` exits non-zero and the output names `PORT`
    - Remove every container started here; if a port is busy, use another host port and record it
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6, 4.3, 4.4, 8.4_
  - [x] 7.3 Inspect the image (V7, V10, V11, V12, V13, V14, V15)
    - V7: `docker image inspect -f '{{.Config.User}}' hello-be` prints `65532:65532`; V10: `docker image inspect -f '{{.Size}}' hello-be` is under 30000000, record the value
    - V11: the four `org.opencontainers.image.*` labels are present and non-empty; V12: exposed port `8000/tcp` and entrypoint `[/backend]`
    - V13 and V14: with a `backend/.env` present (create a placeholder copy of the example if none exists and remove it afterwards), rebuild and run `docker export $(docker create hello-be) | tar -t`; no `.env` entry, no `.go` file, no Go toolchain; remove the created container
    - V15: `docker history --no-trunc hello-be` shows no Config_Variables value
    - _Requirements: 1.5, 1.6, 1.7, 2.1, 2.2, 2.3, 4.1, 4.2, 5.1, 5.2, 5.3, 6.5, 6.7_
  - [x] 7.4 Check the env example, git and the build context (V16, V17, V19)
    - V16: `grep -E '^(APP_NAME|PORT|AUTH0_DOMAIN|AUTH0_AUDIENCE|CORS_ALLOWED_ORIGINS)=' .env.example` prints five lines; read the comments
    - V17: `git check-ignore -v .env` shows `.env` ignored and `git ls-files .env.example` lists the example
    - V19: build with `--progress=plain`, note the `transferring context` size, run `touch README.md`, rebuild and see the compile step `CACHED`
    - _Requirements: 6.1, 6.2, 6.3, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3_
  - [x] 7.5 Verify the tag behaviour (V22, V24, V25, V26)
    - V22: `make docker-build IMAGE_TAG=v1.2.3`, `docker image inspect hello-be:v1.2.3`, and the V2 health check against that tag
    - V24: `IMAGE_TAG=env make docker-build` gives `hello-be:env`; `IMAGE_TAG=env make docker-build IMAGE_TAG=cli` gives `hello-be:cli`
    - V25: `make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=test` lists the image under that name; do not push
    - V26: `make docker-build IMAGE_TAG=`, `IMAGE_TAG='a b'`, `IMAGE_TAG=a:b` and `IMAGE_TAG=-x` each exit non-zero, print the value and create no image; add a 129-character tag
    - _Requirements: 11.1, 11.3, 11.4, 11.5, 11.7_
  - [x] 7.6 Clean up and check the scope (V28)
    - `docker image rm` every tag from 7.5 (`v1.2.3`, `env`, `cli`, the ghcr name) and any stopped container; `docker images hello-be` shows only `latest`
    - Remove the placeholder `backend/.env` if task 7.3 created it
    - `git status` shows changes only in `backend/` and `docs/`, no Go file, no `frontend/` or `playwright/` change and no temporary file
    - _Requirements: 10.7_

- [x] 8. Checkpoint
  - Ensure all checks in task 7 pass, no test container is left running, only `hello-be:latest` remains and any placeholder `.env` is removed, ask the user if questions arise

- [x] 9. Update the task page and the backlog
  - [x] 9.1 Update the TK-7 task page
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-7-dockerfile.md` add a `## Verification` table with one row per scenario (builds and runs with health `200`, runs as non-root, image under 30 MB with the measured size, no secrets in the image), each with the command, the observed result and the Docker version
    - Add rows for the tag behaviour: build with a chosen tag, build with the default tag, and the invalid-tag result
    - Set status `Done`, tick the Definition of done items that are met and leave "Code and docs merged through a PR with green CI" unticked
    - Keep the table aligned like the other task pages
    - _Requirements: 5.3, 10.4, 10.6, 11.10_
  - [x] 9.2 Update the FT-1 feature page
    - Set the TK-7 row in `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md` to `Done`, matching the task page
    - _Requirements: 10.5_

- [x] 10. Final check
  - Run `make ci` in `backend/` to confirm the existing checks still pass without Docker; run `git status` and confirm changes are only in `backend/` and `docs/` (Dockerfile, `.dockerignore`, Makefile, README, two design files, TK-7 page, FT-1 page, and `.env.example` only if it changed), with no temporary file, no secret and no local image tag except `hello-be:latest`
  - _Requirements: 9.5, 10.7_

## Notes

- No tasks are marked optional: the files and their verification are the deliverable.
- The design has no Correctness Properties section (build configuration, not a function with an input space), so there are no property test tasks.
- Do not change Go files, `frontend/`, `playwright/`, `.github/workflows/` or `docker-compose.yml`; the push workflow is TK-10 and Compose is EP-3.
- Expected values come from the requirements and the design. If a check fails, fix the Dockerfile, ignore file or Makefile, not the expected value; if a result is unclear, record an open question and ask the user.
- Docker commands need a running daemon. Start containers detached with a name and remove them at the end of the group; never leave a container or an extra tag behind.
- Do not push any image and do not use real Auth0 values; use the placeholders from `.env.example`.
- Record the `docker version` output used for the verification rows.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "3.1", "4.1"] },
    { "id": 2, "tasks": ["5"] },
    { "id": 3, "tasks": ["6.1", "6.2"] },
    { "id": 4, "tasks": ["7.1"] },
    { "id": 5, "tasks": ["7.2"] },
    { "id": 6, "tasks": ["7.3"] },
    { "id": 7, "tasks": ["7.4"] },
    { "id": 8, "tasks": ["7.5"] },
    { "id": 9, "tasks": ["7.6"] },
    { "id": 10, "tasks": ["8"] },
    { "id": 11, "tasks": ["9.1", "9.2"] },
    { "id": 12, "tasks": ["10"] }
  ]
}
