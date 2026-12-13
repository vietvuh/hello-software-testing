# TK-52 Welcome API: GET /backend/v0/hello

| Field | Value |
| --- | --- |
| Issue | [#82](https://github.com/vietvuh/hello-software-testing/issues/82) |
| Feature | [FT-5](../FT-5-backend-welcome-api.md) |
| Status | Done |
| Requirements | REQ-APP-01, REQ-APP-09, REQ-APP-24 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-4, TK-5, TK-31 |
| Estimate | S |

## Description

Implement the public `GET /backend/v0/hello` endpoint. It answers `200` with
`{"message": "Welcome to <APP_NAME>"}`. When `APP_NAME` is not set or is blank, the name is
`Hello Software Testing` (DEC-27).

Backend task: work only in `backend/`, following [backend/design/](../../../../backend/design/).

- `internal/config`: apply the default name.
- `internal/handler`: a hello handler that receives the name (the `Handlers` struct in
  [design.md](../../../../backend/design/design.md)).
- `internal/server/routes.go`: register `GET /hello` in the `/backend/v0` group.
- Unit tests next to the code: table-driven handler and config tests.
- Keep `backend/api/` (the default name in the description), `backend/design/`,
  `backend/README.md` and `backend/.env.example` in step.

CORS and the not-found answers already work for every path under `/backend/*` (TK-4, TK-31):
no new code is expected for them, only tests that they apply to `/hello`.

## Acceptance criteria

```gherkin
Scenario: Welcome message uses the configured name
  Given the backend runs with APP_NAME="Hello Testing"
  When a client sends GET /backend/v0/hello
  Then the response status is 200
  And the Content-Type is application/json
  And the body is {"message": "Welcome to Hello Testing"}

Scenario Outline: Name is not set
  Given the backend runs with APP_NAME <value>
  When a client sends GET /backend/v0/hello
  Then the body is {"message": "Welcome to Hello Software Testing"}

  Examples:
    | value       |
    | not set     |
    | empty       |
    | only spaces |

Scenario: Name with special characters
  Given APP_NAME contains quotes, "&", "<", ">" and non-ASCII letters
  When a client sends GET /backend/v0/hello
  Then the message in the parsed JSON contains the name unchanged

Scenario: Public endpoint
  Given a request without credentials, or with any Authorization header
  When it calls GET /backend/v0/hello
  Then the response is the welcome message

Scenario: Unsupported method
  When a client sends POST, PUT, PATCH, DELETE or HEAD /backend/v0/hello
  Then the response status is 404
  And the body is {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}, empty for HEAD
  But OPTIONS returns 204

Scenario: Browser call from the frontend origin
  Given a request with Origin http://localhost:5173
  When it calls GET /backend/v0/hello
  Then the response allows that origin

Scenario: Quality gate
  When I run "make ci" in backend/
  Then unit tests, lint and build pass
```

## Test cases

Automated by [TK-53](TK-53-api-tests-welcome.md) ([test design](../../../test/FT-5/test-design.md)):

- [TC-HELLO-01](../../../test/FT-5/test-cases/TC-HELLO-01-TK-52-returns-welcome.md)
- [TC-HELLO-02](../../../test/FT-5/test-cases/TC-HELLO-02-TK-52-configured-name.md)
- [TC-HELLO-03](../../../test/FT-5/test-cases/TC-HELLO-03-TK-52-default-name.md)
- [TC-HELLO-04](../../../test/FT-5/test-cases/TC-HELLO-04-TK-52-special-characters.md)
- [TC-HELLO-05](../../../test/FT-5/test-cases/TC-HELLO-05-TK-52-client-input.md)
- [TC-HELLO-06](../../../test/FT-5/test-cases/TC-HELLO-06-TK-52-unsupported-methods.md)
- [TC-HELLO-07](../../../test/FT-5/test-cases/TC-HELLO-07-TK-52-options.md)
- [TC-HELLO-08](../../../test/FT-5/test-cases/TC-HELLO-08-TK-52-cors.md)
- [TC-HELLO-09](../../../test/FT-5/test-cases/TC-HELLO-09-TK-52-near-miss-path.md)

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
