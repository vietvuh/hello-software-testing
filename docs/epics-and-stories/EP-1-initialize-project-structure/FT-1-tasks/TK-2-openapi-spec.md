# TK-2 Write the OpenAPI spec for all listed APIs

| Field | Value |
| --- | --- |
| Issue | [#23](https://github.com/vietvuh/hello-software-testing/issues/23) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | In review |
| Requirements | REQ-APP-10 (describes REQ-APP-01 to 05, 08, 09) |
| Depends on | TK-1 |
| Estimate | M |

## Description

Create `backend/api/openapi.yaml` (OpenAPI 3.1) describing every backend API from
[product.md](../../../../.kiro/steering/product.md):

- `GET /backend/v0/hello`: 200 `{message}`.
- `GET /backend/v0/greeting`: `bearerAuth` (JWT) security; 200 `{message}`; 401 with
  `ERR_TOKEN_REQUIRED` and `ERR_ILLEGAL_TOKEN` examples.
- `GET /backend/v0/health`: 200 `{status}`.
- Shared `Error` schema `{ "error-code", "error-message" }` and a reusable `NotFound`
  response (`ERR_NOT_FOUND`, "Page not Found").
- Server URL `http://localhost:8000`, info, tags, and examples for every response.

Add a lint config (e.g. Redocly CLI or Spectral) and a `make api-lint` target.

Also provide **`backend/api/README.md`**: a readable Markdown version of the whole
spec (endpoints, auth, request and response schemas, status codes, examples) so readers can
understand the API on GitHub without any extra tool. It is generated from `openapi.yaml`
(`make api-docs`, generator chosen in this task) rather than written by hand, and CI checks
it is up to date. Whether the
backend also serves the spec over HTTP is OQ-02; this task only creates the files.

## Implementation notes

- Added `make api-lint`, `make api-docs` and `make api-check`; `make ci` now runs
  `api-check`.
- Wiring `make ci` (and so `api-check`) into the `backend-pr` workflow belongs to
  [TK-8](TK-8-backend-pr-workflow.md). This task does not change `.github/workflows/`.

## Acceptance criteria

```gherkin
Scenario: Spec is valid
  When the OpenAPI linter runs on backend/api/openapi.yaml
  Then it reports no errors

Scenario: Spec matches the contract
  Given product.md
  Then every path, method, status code, JSON field name, error code and error message in
    product.md appears in the spec exactly
  And /greeting declares bearer JWT security, public paths declare none

Scenario: Examples are present
  Then every response in the spec has an example body

Scenario: Readable Markdown version of the spec
  Given backend/api/README.md
  When I open it on GitHub without any other tool
  Then for every endpoint I can read the method, path, description, authentication,
    parameters, each response status with its schema, and example bodies
  And the shared error format and all error codes are listed

Scenario: Markdown stays in sync with the spec
  Given openapi.yaml was changed
  When "make api-docs" is run
  Then backend/api/README.md is regenerated
  And CI fails if the committed README.md differs from the regenerated one
```
