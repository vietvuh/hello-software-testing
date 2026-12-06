# TK-2 Write the OpenAPI spec for all listed APIs

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-10 (describes REQ-APP-01 to 05, 08, 09) |
| Depends on | TK-1 |
| Estimate | M |

## Description

Create `backend/api-spec/openapi.yaml` (OpenAPI 3.1) describing every backend API from
[product.md](../../../../.kiro/steering/product.md):

- `GET /backend/v0/hello`: 200 `{message}`.
- `GET /backend/v0/greeting`: `bearerAuth` (JWT) security; 200 `{message}`; 401 with
  `ERR_TOKEN_REQUIRED` and `ERR_ILLEGAL_TOKEN` examples.
- `GET /backend/v0/health`: 200 `{status}`.
- Shared `Error` schema `{ "error-code", "error-message" }` and a reusable `NotFound`
  response (`ERR_NOT_FOUND`, "Page not Found").
- Server URL `http://localhost:8000`, info, tags, and examples for every response.

Add a lint config (e.g. Redocly CLI or Spectral) and a `make api-lint` target. Whether the
backend also serves the spec over HTTP is OQ-02; this task only creates the file.

## Acceptance criteria

```gherkin
Scenario: Spec is valid
  When the OpenAPI linter runs on backend/api-spec/openapi.yaml
  Then it reports no errors

Scenario: Spec matches the contract
  Given product.md
  Then every path, method, status code, JSON field name, error code and error message in
    product.md appears in the spec exactly
  And /greeting declares bearer JWT security, public paths declare none

Scenario: Examples are present
  Then every response in the spec has an example body
```
