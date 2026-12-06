# EP-3 Environment and deployment

| Field | Value |
| --- | --- |
| Issue | [#6](https://github.com/vietvuh/hello-software-testing/issues/6) |
| Status | Draft |
| Requirements | REQ-DEL-05, 10, 11; REQ-TST-06 ([docs/requirements](../../requirements/README.md)) |
| Owner | Viet (PO) |

## Goal

Anyone can run the whole example app on their own machine with one command, and run the
automated tests (Playwright and k6) against it, without a shared environment.

## Scope

- In: a **local** environment only. Docker Compose running frontend (port 3000) and backend
  (port 8000), local configuration, and running the Playwright and k6 suites locally
  against that stack.
- Out (for now): shared test, staging or production environments, cloud deployment,
  infrastructure as code, running these suites in CI. These may become later features of
  this epic.

## Features

| ID | Feature | Status | Issue |
| --- | --- | --- | --- |
| [FT-6](FT-6-local-environment-docker-compose.md) | Local environment with Docker Compose | Draft | [#14](https://github.com/vietvuh/hello-software-testing/issues/14) |
| [FT-7](FT-7-run-tests-locally.md) | Run tests locally against the Compose stack | Draft | [#15](https://github.com/vietvuh/hello-software-testing/issues/15) |

## Risks and non-functional needs

- Auth0 must allow `http://localhost:3000` as callback, logout URL and web origin (FT-3).
- Secrets for the local stack (Auth0 test-user password) stay in an untracked `.env`.
- Load tests run only against the local stack, never against a shared or external service.

## Test strategy

- Smoke check after `docker compose up`: frontend on 3000, backend `/backend/v0/health` on
  8000.
- The test suites themselves are defined by their own features; this epic makes them
  runnable locally with one command each.
