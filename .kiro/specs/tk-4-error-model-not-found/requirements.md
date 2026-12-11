# Requirements Document

## Introduction

TK-4 adds the shared JSON error model and the custom Echo error handler to the backend
skeleton, so every later endpoint inherits one error format and the not-found rule
(REQ-APP-09, DEC-10).

Scope is `backend/` only: the `internal/apierror` package (error type and codes) and a custom
`HTTPErrorHandler` in `internal/server`. The JWT middleware that produces the 401 errors
arrives in FT-9; TK-4 only defines the 401 codes and makes the handler able to render them.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md`,
`.kiro/steering/product.md`, `backend/design/design.md`.

## Glossary

- **Backend**: The Go + Echo service in `backend/`.
- **Error_Body**: The JSON object `{"error-code": "<code>", "error-message": "<message>"}` returned for every error under `/backend/*`.
- **Api_Error**: The Go type in `internal/apierror` that carries an HTTP status, an error code and an error message, and serialises to the Error_Body.
- **Error_Code**: One of `ERR_NOT_FOUND`, `ERR_ILLEGAL_TOKEN`, `ERR_TOKEN_REQUIRED`, `ERR_INTERNAL`.
- **Error_Handler**: The custom Echo `HTTPErrorHandler` in `internal/server` that turns every error into a response.
- **Backend_Path**: A request path equal to `/backend` or starting with `/backend/`. A path such as `/backendx` is not a Backend_Path.
- **Unmatched_Request**: A request for which Echo reports 404 (no route for the path) or 405 (route exists, method not allowed).
- **Registered_Route**: A path and method pair registered in `registerRoutes`.

## Requirements

### Requirement 1: Shared error type

**User Story:** As a backend developer, I want one error type and one set of error codes, so that every endpoint builds error bodies the same way.

#### Acceptance Criteria

1. THE Api_Error SHALL carry an HTTP status, an Error_Code and an error message.
2. THE Api_Error SHALL serialise to a JSON object with exactly the two fields `error-code` and `error-message`.
3. THE apierror package SHALL define the Error_Code constants `ERR_NOT_FOUND`, `ERR_ILLEGAL_TOKEN`, `ERR_TOKEN_REQUIRED` and `ERR_INTERNAL`.
4. THE apierror package SHALL provide constructors for the four Error_Code values with these exact status and message pairs: `ERR_NOT_FOUND` with 404 and "Page not Found", `ERR_ILLEGAL_TOKEN` with 401 and "Token is illegal", `ERR_TOKEN_REQUIRED` with 401 and "Token is missing", `ERR_INTERNAL` with 500 and "Internal server error".
5. FOR ALL Api_Error values, serialising to JSON then parsing the JSON SHALL produce an Error_Body with the same Error_Code and error message (round-trip property).

### Requirement 2: Not-found mapping under /backend

**User Story:** As an API client, I want every unknown path or unsupported method under `/backend/*` to return the same 404 body, so that I can rely on one not-found contract.

#### Acceptance Criteria

1. WHEN a request with a Backend_Path is an Unmatched_Request, THE Error_Handler SHALL respond with status 404 and the Error_Body `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`.
2. WHEN a request uses an unknown path such as `GET /backend/v0/nope`, THE Error_Handler SHALL respond with the `ERR_NOT_FOUND` Error_Body and status 404.
3. WHEN a request uses an unknown version such as `GET /backend/v1/health`, THE Error_Handler SHALL respond with the `ERR_NOT_FOUND` Error_Body and status 404.
4. WHEN a request uses a Registered_Route path with an unregistered method such as `POST /backend/v0/health` or `DELETE /backend/v0/health`, THE Error_Handler SHALL respond with the `ERR_NOT_FOUND` Error_Body and status 404 instead of status 405.
5. WHEN the Error_Handler responds with an Error_Body, THE Error_Handler SHALL set the `Content-Type` header to `application/json`.
6. WHEN the Error_Handler maps a 405 to the `ERR_NOT_FOUND` response, THE Error_Handler SHALL omit the `Allow` header from the response.
7. WHEN a request to `/backend` or `/backend/` is an Unmatched_Request, THE Error_Handler SHALL respond with the `ERR_NOT_FOUND` Error_Body and status 404.

### Requirement 3: Registered routes are unaffected

**User Story:** As an API client, I want valid requests to keep working, so that the error handler never hides a successful response.

#### Acceptance Criteria

1. WHEN a request matches a Registered_Route and the handler returns no error, THE Backend SHALL return the handler's own response without invoking the Error_Handler.
2. WHEN the Error_Handler is invoked after the response has been committed, THE Error_Handler SHALL leave the response unchanged.

### Requirement 4: Rendering Api_Error values

**User Story:** As a backend developer, I want handlers and middleware to return an Api_Error and get the right response, so that FT-9 can emit its 401 errors without extra error-handling code.

#### Acceptance Criteria

1. WHEN a handler or middleware returns an Api_Error, THE Error_Handler SHALL respond with the status and Error_Body carried by that Api_Error.
2. WHEN a handler or middleware returns an Api_Error wrapped in another error, THE Error_Handler SHALL respond with the status and Error_Body of the wrapped Api_Error.
3. WHEN an Api_Error for `ERR_TOKEN_REQUIRED` is returned, THE Error_Handler SHALL respond with status 401 and the Error_Body `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}`.
4. WHEN an Api_Error for `ERR_ILLEGAL_TOKEN` is returned, THE Error_Handler SHALL respond with status 401 and the Error_Body `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.

### Requirement 5: Internal errors do not leak details

**User Story:** As a security-minded maintainer, I want unexpected failures to return a generic 500, so that stack traces and internal messages never reach clients.

#### Acceptance Criteria

1. IF a handler panics on a Backend_Path, THEN THE Backend SHALL respond with status 500 and the Error_Body `{"error-code": "ERR_INTERNAL", "error-message": "Internal server error"}`.
2. IF a handler returns an error that is neither an Api_Error nor a 404 or 405 Echo error, THEN THE Error_Handler SHALL respond with status 500 and the `ERR_INTERNAL` Error_Body.
3. IF the Error_Handler produces a 500 response, THEN THE Error_Handler SHALL exclude the panic value, the error text and any stack trace from the response body.
4. WHEN the Error_Handler produces a 500 response, THE Backend SHALL write the underlying error to the structured log.
5. WHEN the Error_Handler logs an error, THE Backend SHALL exclude the `Authorization` header value from the log entry.

### Requirement 6: Paths outside /backend

**User Story:** As a maintainer, I want paths outside `/backend/*` to keep Echo's default behaviour, so that the scope of REQ-APP-09 stays exact.

#### Acceptance Criteria

1. WHEN a request without a Backend_Path is an Unmatched_Request, THE Error_Handler SHALL respond with status 404 using Echo's default error response.
2. WHEN a request without a Backend_Path is an Unmatched_Request, THE Error_Handler SHALL omit the `ERR_NOT_FOUND` Error_Body from the response.

### Requirement 7: Wiring and documentation

**User Story:** As a student reading the code, I want the handler installed in one obvious place and the design docs kept current, so that the chain from requirement to test stays visible.

#### Acceptance Criteria

1. THE server.New function SHALL install the Error_Handler on the Echo instance, replacing the TK-4 placeholder comment.
2. THE backend design documents SHALL describe the Api_Error type, the Error_Code values and the Error_Handler mapping rules.
3. THE `backend/api/openapi.yaml` SHALL keep its three contract Error_Code values (`ERR_NOT_FOUND`, `ERR_ILLEGAL_TOKEN`, `ERR_TOKEN_REQUIRED`) unchanged, because `ERR_INTERNAL` is a fallback outside the `product.md` contract.
4. THE TK-4 task document SHALL list the automated test names that implement each acceptance scenario.
