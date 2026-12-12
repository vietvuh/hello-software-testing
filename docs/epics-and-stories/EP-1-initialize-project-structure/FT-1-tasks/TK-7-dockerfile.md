# TK-7 Backend Dockerfile and local env example

| Field | Value |
| --- | --- |
| Issue | [#28](https://github.com/vietvuh/hello-software-testing/issues/28) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Done |
| Requirements | REQ-DEL-01 |
| Depends on | TK-3, TK-5 |
| Estimate | S |

## Description

- `backend/Dockerfile`: multi-stage. Build stage on the official Go image, static binary
  (`CGO_ENABLED=0`, `-trimpath`, `-ldflags "-s -w"`). Runtime on `gcr.io/distroless/static:nonroot`, `EXPOSE 8000`. OCI labels, including
  `org.opencontainers.image.source=https://github.com/vietvuh/hello-software-testing` so
  GHCR links the package to the repo.
- `backend/.dockerignore`.
- `backend/.env.example` with placeholders for every variable from TK-3, no real values.

## Acceptance criteria

```gherkin
Scenario: Image builds and runs
  When I run "docker build -t hello-be backend/" and "docker run -p 8000:8000 hello-be"
  Then GET http://localhost:8000/backend/v0/health returns 200

Scenario: Runs as non-root
  When I inspect the image
  Then the configured user is not root

Scenario: Small image
  Then the image is under 30 MB

Scenario: No secrets
  Then .env.example contains only placeholders and .env is git-ignored
```

## Verification

Run with Docker 29.10.2, from `backend/`.

| Scenario | Command | Observed result | Docker |
| --- | --- | --- | --- |
| Image builds and runs | `make docker-build`, then `docker run` with the host port mapped, then `curl -i http://localhost:18000/backend/v0/health` | Build exits 0. Health returns `200` with `{"status":"UP"}`. Host port 18000 was used because 8000 was busy | 29.10.2 |
| Runs as non-root | `docker image inspect -f '{{.Config.User}}' hello-be`; host `/proc/<pid>/status` of the container process | `65532:65532`; `Uid` is 65532. `docker top` does not work here because the distroless image has no `ps` | 29.10.2 |
| Small image | `docker image inspect -f '{{.Size}}' hello-be` | 9874518 bytes (about 9.9 MB), under the 30 MB limit | 29.10.2 |
| No secrets in the image | With a `backend/.env` present: `docker export $(docker create hello-be) \| tar -t`; `docker history --no-trunc hello-be` | No `.env` entry in the file list; no configuration value in the history | 29.10.2 |
| Build with a chosen tag | `make docker-build IMAGE_TAG=v1.2.3`, then run `hello-be:v1.2.3` and call health | Image `hello-be:v1.2.3` exists; health returns `200` | 29.10.2 |
| Build with the default tag | `make docker-build` | Image `hello-be:latest` | 29.10.2 |
| Invalid tag | `make docker-build IMAGE_TAG='a b'`; also an empty tag, `a:b`, `-x` and 129 characters | Exit 2 with `invalid IMAGE_TAG '<value>': ...`; no image is created | 29.10.2 |

## Definition of done

- [x] `backend/Dockerfile` and `backend/.dockerignore` added, image builds and runs
- [x] Image runs as non-root and is under 30 MB
- [x] `backend/.env.example` holds placeholders only and `.env` is git-ignored
- [x] `make docker-build` builds the image with a chosen or default tag
- [x] Verification table filled in with observed results
- [ ] Code and docs merged through a PR with green CI
