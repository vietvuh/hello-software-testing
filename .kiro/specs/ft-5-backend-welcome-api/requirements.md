# Requirements Document

## Introduction

FT-5 adds the public welcome endpoint `GET /backend/v0/hello`. This spec covers its two tasks:
TK-52 (implementation, `backend/`) and TK-53 (functional tests, `playwright/`).

Sources: [FT-5](../../../docs/epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md),
[TK-52](../../../docs/epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md),
[TK-53](../../../docs/epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-53-api-tests-welcome.md),
the [FT-5 test design](../../../docs/test/FT-5/test-design.md), `backend/api/openapi.yaml`,
[product.md](../../steering/product.md), DEC-11, 21, 23, 27 and [backend/design/](../../../backend/design/).

## Requirement analysis

| Source requirement | What FT-5 must do | Current state |
| --- | --- | --- |
| REQ-APP-01: public welcome message with the application name | New handler and route; default name (DEC-27) | `APP_NAME` is read into `config.AppName`; no default, no route, so `/hello` answers 404 |
| REQ-APP-09: unsupported methods answer `ERR_NOT_FOUND` | Nothing new; verify on `/hello` | The error handler covers every path under `/backend/*` |
| REQ-APP-24: the frontend origin may call it | Nothing new; verify on `/hello` | CORS middleware applies to all routes |
| API contract (FT-1) | `200`, schema `Message` | `openapi.yaml` already defines the path; only the default name is undocumented |

Already answered: the default name (DEC-27, was OQ-06).

Points no source answers:

- **Spaces around a name.** `config.get` already trims every setting, so `"  Demo  "` gives
  `Welcome to Demo`. This spec keeps that behaviour and does not add a test case for it.
- **Longest name.** No limit is added.

## Requirements

### Requirement 1: Welcome message (TK-52)

**User Story:** As a visitor, I want a welcome message that names the application, so that I
know what I opened.

#### Acceptance Criteria

1. WHEN a client sends `GET /backend/v0/hello`, THE backend SHALL answer `200` with
   `Content-Type` `application/json` and exactly `{"message": "Welcome to <APP_NAME>"}`.
2. IF `APP_NAME` is not set, empty or only spaces, THEN THE backend SHALL start and use
   `Hello Software Testing`.
3. THE message SHALL carry the name unchanged, including quotes, `&`, `<`, `>` and non-ASCII
   letters.
4. THE endpoint SHALL need no credentials and SHALL ignore request headers and query strings.

### Requirement 2: Methods and origins (TK-52)

#### Acceptance Criteria

1. `POST`, `PUT`, `PATCH`, `DELETE` and `HEAD` SHALL answer `404 ERR_NOT_FOUND` (no body for
   `HEAD`); `OPTIONS` SHALL answer `204`.
2. A request from an allowed origin SHALL get `Access-Control-Allow-Origin`; another origin
   SHALL not.

### Requirement 3: Unit tests and documents (TK-52)

#### Acceptance Criteria

1. Table-driven tests SHALL cover the handler, the default name and the route.
2. `backend/api/`, `backend/design/`, `backend/README.md` and `backend/.env.example` SHALL
   match the behaviour.
3. `make ci` SHALL pass in `backend/`.

### Requirement 4: Functional tests (TK-53)

#### Acceptance Criteria

1. THE file `playwright/tests/api/public/hello.spec.ts` SHALL automate TC-HELLO-01 to 09, with
   one test per data row, titled with the case ID and tagged `@api`.
2. TC-HELLO-02 to 04 SHALL run against a second backend with the `APP_NAME` of the row, not
   inherited from the shell.
3. Without Go those tests SHALL be skipped locally and SHALL fail when `CI` is set.
4. TC-CORS-05 SHALL keep passing.
5. `npm run test:api:public` and `npm run check` SHALL pass.
6. IF the welcome text changes, THEN TC-HELLO-01 or TC-HELLO-02 SHALL fail.

### Requirement 5: Traceability

#### Acceptance Criteria

1. Automated cases SHALL have status `Automated` in the mapping and name the spec file.
2. TK-52, TK-53 and FT-5 SHALL be marked `Done` after verification.
