# TK-7 Backend Dockerfile and local env example

| Field | Value |
| --- | --- |
| Issue | [#28](https://github.com/vietvuh/hello-software-testing/issues/28) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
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
