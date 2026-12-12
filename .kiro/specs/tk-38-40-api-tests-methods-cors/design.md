# Design Document

## Overview

Ten method tests (TK-38) join `not-found.spec.ts`, thirteen CORS tests (TK-39) go in
`cors.spec.ts`, and one test (TK-40) in `cors-origins.spec.ts` starts its own backend with two
origins.

## Checked against the running backend

On `http://localhost:8000` (Compose stack):

| Request | Observed |
| --- | --- |
| `POST`, `PUT`, `PATCH`, `DELETE`, `PROPFIND` on health | `404 ERR_NOT_FOUND`, no `Allow` |
| `HEAD` on health | `404`, JSON content type, no body |
| `OPTIONS` on health / unknown path, no `Origin` | `204` / `404 ERR_NOT_FOUND` |
| Preflight from `http://localhost:5173` on an unknown path | `204`, origin echoed, methods `GET,OPTIONS`, headers `Authorization,Content-Type` |
| Preflight with `Origin: null` | `204`, no `Access-Control-Allow-*` |

No defect found. A second backend built from `backend/`, started with
`CORS_ALLOWED_ORIGINS="http://a.test, http://b.test"`, also answered as TC-CORS-05 expects.

## Architecture

```text
tests/api/public/not-found.spec.ts      + TC-ERR-19, 20, 21, 24      (pathClient)
tests/api/public/cors.spec.ts           TC-CORS-01, 02, 03, 04, 06   (pathClient, corsClient)
tests/api/public/cors-origins.spec.ts   TC-CORS-05                   (secondBackend fixture)
        │
        ▼
src/api/clients/path.client.ts     + send(method, path, options)
src/api/clients/cors.client.ts     preflight(path, origin, requestHeaders?)
src/api/assertions/cors.ts         expectNoCorsAllowHeaders()
src/fixtures/second-backend.fixture.ts   builds and runs the second backend
```

| File | Change | Why |
| --- | --- | --- |
| `path.client.ts` | `send(method, path, options)` using `request.fetch`; `get` stays | TK-38 needs any method, including `PROPFIND` |
| `cors.client.ts` | `preflight()`: `OPTIONS` with `Origin` and `Access-Control-Request-Method` | The preflight shape is written once |
| `assertions/cors.ts` | No response header starts with `access-control-allow-` | Used by TC-CORS-02 |
| `api.fixture.ts` | Add the `corsClient` fixture | Same pattern as `pathClient` |
| `eslint.config.mjs` | Add `expectNoCorsAllowHeaders` to `assertFunctionNames` | Same pattern as `expectNotFound` |

## Test design per case

| Case | Tests | Approach |
| --- | --- | --- |
| TC-ERR-19 | 5 methods | `expectNotFound`, and no `allow` header |
| TC-ERR-20 | 1 | `HEAD`: status, content type, empty body |
| TC-ERR-21 | `POST` with `{}`, `OPTIONS` | `expectNotFound` |
| TC-ERR-24 | plain, preflight | status 204, empty body |
| TC-CORS-01 | health, unknown path | 204, empty body, origin, methods include `GET` not `HEAD`, both headers (any case), no credentials header |
| TC-CORS-02 | 1 | 204, `expectNoCorsAllowHeaders` |
| TC-CORS-03 | `GET` health, `GET` unknown, `POST` health | usual status and body, origin echoed, no credentials header |
| TC-CORS-04 | other origin, no origin | 200 `UP`, no `access-control-allow-origin` |
| TC-CORS-06 | 5 origins | 204, no `access-control-allow-origin` |
| TC-CORS-05 | 1, three steps | listed origins echoed, `http://localhost:5173` not |

That is 24 new tests.

## The second backend (TK-40)

**Decision: a Playwright fixture starts it, not `webServer`.** The task proposes `webServer`.
`webServer` is global: it would start for every run, E2E included, and if it failed (no Go, a
build error) no test would run. That breaks the TK-40 criterion "The other tests are not
affected".

The worker-scoped `secondBackend` fixture, used only by `cors-origins.spec.ts`:

1. Runs `go build` of `./cmd/backend` into a temporary folder.
2. Starts the binary with a free `PORT` and the two origins, with the temporary folder as
   working directory, so `backend/.env` is not read.
3. Waits until `GET /backend/v0/health` answers, then gives the base URL to the test.
4. Stops the process and removes the folder.

| Situation | Result |
| --- | --- |
| No `go` on the path, local run | TC-CORS-05 skipped, with the reason |
| No `go` on the path, `CI` set | TC-CORS-05 fails, so CI cannot lose the case silently |
| Build or start fails | TC-CORS-05 fails with the output; other tests run |

The test starts the service from source but checks it only over HTTP. TC-CORS-05 names base
URL port 8000; its precondition is updated to "a second backend on a free port".

Rejected: marking the case `Manual` (the task's other option), since Go is already needed to
work on the backend.

## Verification

- `npm run check`, `npm run test:api:public`, and a `--repeat-each=5` run.
- TK-39 "A wrong origin setting is visible": run the CORS tests against a second instance
  started with `http://other.test` (`API_BASE_URL`); TC-CORS-01 and 03 must fail.
- TK-40 isolation: run the API tests with `go` hidden from `PATH`; TC-CORS-05 is skipped and
  the rest pass.
- No property-based tests: fixed, designed cases with listed data rows.

## Risks and open points

- `backend/go.mod` asks for Go 1.27.5; this machine has 1.24.6 and relies on
  `GOTOOLCHAIN=auto`. The first build on a clean machine downloads the toolchain and modules,
  so the fixture gets a long timeout.
- TC-CORS-01 to 06 assume the default origin. A `.env` that changes `CORS_ALLOWED_ORIGINS`
  fails them, which is what TK-39 asks for.
