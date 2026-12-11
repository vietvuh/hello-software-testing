# Requirements Document

## Introduction

TK-2 adds the machine-readable and human-readable API contract for the backend. The deliverables are `backend/api/openapi.yaml` (OpenAPI 3.1), a linter configuration with `make api-lint`, a generated `backend/api/README.md` produced by `make api-docs`, and a check that the committed Markdown matches the spec. The contract values come from `.kiro/steering/product.md`. All deliverables live inside `backend/`. This task only creates files; serving the spec over HTTP is open question OQ-02 and is out of scope.

Source: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-2-openapi-spec.md` (requirement REQ-APP-10, describing REQ-APP-01 to 05, 08, 09).

## Glossary

- **Spec**: The file `backend/api/openapi.yaml`, written in OpenAPI 3.1.
- **Contract**: The paths, methods, status codes, JSON field names, error codes and error messages defined in `.kiro/steering/product.md`.
- **Linter**: The OpenAPI lint tool run by `make api-lint`, configured by a config file inside `backend/api/`.
- **Doc_Generator**: The tool run by `make api-docs` that converts the Spec into Markdown.
- **API_Readme**: The file `backend/api/README.md`, generated from the Spec.
- **Api_Check**: The `make` target that regenerates the API_Readme into a temporary location and compares it with the committed file.
- **Public_Operation**: An operation that needs no credentials (`/hello`, `/health`).
- **Private_Operation**: An operation that needs `Authorization: Bearer <token>` (`/greeting`).
- **Error_Schema**: The shared schema `{ "error-code", "error-message" }`.
- **Backend_CI**: The `make ci` target and the `backend-pr` workflow that calls it.

## Requirements

### Requirement 1: Spec metadata and structure

**User Story:** As a student reading the backend, I want a valid OpenAPI 3.1 file with clear metadata, so that I can load it in any OpenAPI tool.

#### Acceptance Criteria

1. THE Spec SHALL declare `openapi: 3.1.0` and an `info` block with title, version and description.
2. THE Spec SHALL declare the server URL `http://localhost:8000`.
3. THE Spec SHALL declare the tags `Public`, `Private` and `Operations` and assign every operation to one tag.
4. THE Spec SHALL give every operation a unique `operationId` and a one-sentence `summary`.
5. THE Spec SHALL be located at `backend/api/openapi.yaml`.

### Requirement 2: Hello endpoint

**User Story:** As a frontend developer, I want the public welcome endpoint documented, so that I can render the visitor message.

#### Acceptance Criteria

1. THE Spec SHALL describe `GET /backend/v0/hello` as a Public_Operation without a `security` requirement.
2. THE Spec SHALL describe the `200` response of `GET /backend/v0/hello` with `application/json` body `{ "message": string }`.
3. THE Spec SHALL give the `200` response of `GET /backend/v0/hello` an example body `{ "message": "Welcome to <APP_NAME>" }` with a concrete application name.

### Requirement 3: Health endpoint

**User Story:** As a platform engineer, I want the health endpoint documented, so that I can configure probes.

#### Acceptance Criteria

1. THE Spec SHALL describe `GET /backend/v0/health` as a Public_Operation without a `security` requirement.
2. THE Spec SHALL describe the `200` response of `GET /backend/v0/health` with `application/json` body `{ "status": string }`.
3. THE Spec SHALL give the `200` response of `GET /backend/v0/health` the example body `{ "status": "UP" }`.

### Requirement 4: Greeting endpoint and security

**User Story:** As a test engineer, I want the private greeting endpoint and its token errors documented, so that I can derive positive and negative test cases.

#### Acceptance Criteria

1. THE Spec SHALL define a security scheme `bearerAuth` of type `http`, scheme `bearer`, bearer format `JWT`.
2. THE Spec SHALL apply `bearerAuth` to `GET /backend/v0/greeting`.
3. THE Spec SHALL describe the `200` response of `GET /backend/v0/greeting` with `application/json` body `{ "message": string }` and the example `{ "message": "Hello Jane Doe" }`.
4. THE Spec SHALL describe the `401` response of `GET /backend/v0/greeting` with the Error_Schema body.
5. THE Spec SHALL give the `401` response two named examples: `tokenRequired` with `error-code` `ERR_TOKEN_REQUIRED` and `error-message` `Token is missing`, and `illegalToken` with `error-code` `ERR_ILLEGAL_TOKEN` and `error-message` `Token is illegal`.
6. THE Spec SHALL state in the description of `GET /backend/v0/greeting` which token failures produce `ERR_ILLEGAL_TOKEN` (bad signature, expired, wrong issuer, wrong audience, malformed, wrong scheme) and which produce `ERR_TOKEN_REQUIRED` (no header, empty bearer).

### Requirement 5: Shared error format and not-found response

**User Story:** As a test engineer, I want one reusable error schema and one not-found response, so that every error body is defined once.

#### Acceptance Criteria

1. THE Spec SHALL define the Error_Schema under `components/schemas` with required string properties `error-code` and `error-message`.
2. THE Spec SHALL define a reusable response `NotFound` under `components/responses` with status semantics `404`, the Error_Schema body, `error-code` `ERR_NOT_FOUND` and `error-message` `Page not Found`.
3. THE Spec SHALL reference `NotFound` as the `404` response of every operation.
4. THE Spec SHALL state in the `info` description that any unknown path or unsupported HTTP method under `/backend/*` returns the `NotFound` response.
5. THE Spec SHALL list the error codes `ERR_TOKEN_REQUIRED`, `ERR_ILLEGAL_TOKEN` and `ERR_NOT_FOUND` as an enumeration or description of the Error_Schema `error-code` property.

### Requirement 6: Exact match with the contract

**User Story:** As a lecturer, I want the spec to match `product.md` exactly, so that students can trust the traceability chain.

#### Acceptance Criteria

1. THE Spec SHALL contain exactly the three paths `/backend/v0/hello`, `/backend/v0/greeting` and `/backend/v0/health`, each with the single method `get`.
2. THE Spec SHALL use the JSON field names `message`, `status`, `error-code` and `error-message` exactly as written in `.kiro/steering/product.md`.
3. THE Spec SHALL use the status codes, error codes and error messages exactly as written in `.kiro/steering/product.md`.
4. THE Spec SHALL give every response an `application/json` example body.
5. THE Spec SHALL declare `security` only on `GET /backend/v0/greeting`.

### Requirement 7: Spec linting

**User Story:** As a backend developer, I want an automated lint of the spec, so that invalid or inconsistent specs are caught before merge.

#### Acceptance Criteria

1. THE Backend SHALL provide a Linter configuration file inside `backend/api/`.
2. WHEN a developer runs `make api-lint` in `backend/`, THE Linter SHALL validate `backend/api/openapi.yaml` and report all findings.
3. WHEN the Spec contains no lint errors, THE `make api-lint` target SHALL exit with status 0.
4. IF the Spec contains a lint error, THEN THE `make api-lint` target SHALL exit with a non-zero status.
5. THE Linter configuration SHALL report a missing response example as an error.
6. THE Linter configuration SHALL pin the Linter tool to an exact version.

### Requirement 8: Generated Markdown documentation

**User Story:** As a reader on GitHub, I want a Markdown version of the API, so that I can understand it without extra tools.

#### Acceptance Criteria

1. WHEN a developer runs `make api-docs` in `backend/`, THE Doc_Generator SHALL write `backend/api/README.md` from `backend/api/openapi.yaml`.
2. THE API_Readme SHALL list, for every operation, the HTTP method, path, description, authentication requirement, parameters, each response status with its schema, and example bodies.
3. THE API_Readme SHALL describe the shared Error_Schema and list the error codes `ERR_TOKEN_REQUIRED`, `ERR_ILLEGAL_TOKEN` and `ERR_NOT_FOUND`.
4. THE API_Readme SHALL start with a notice that the file is generated and must not be edited by hand.
5. WHEN `make api-docs` runs twice on an unchanged Spec, THE Doc_Generator SHALL produce byte-identical output.
6. THE Doc_Generator SHALL produce output with LF line endings and no timestamps.
7. THE Doc_Generator SHALL be pinned to an exact version or live in the repository as source code.

### Requirement 9: Markdown sync check

**User Story:** As a reviewer, I want CI to fail when the Markdown is stale, so that the readable docs never drift from the spec.

#### Acceptance Criteria

1. THE Backend SHALL provide a `make api-check` target that runs the Linter and the Api_Check.
2. WHEN the committed API_Readme equals the regenerated output, THE Api_Check SHALL exit with status 0.
3. IF the committed API_Readme differs from the regenerated output, THEN THE Api_Check SHALL exit with a non-zero status and print the instruction to run `make api-docs`.
4. THE Api_Check SHALL leave the working tree unchanged.
5. THE `make ci` target SHALL run `make api-check`.

### Requirement 10: Documentation and scope

**User Story:** As a maintainer, I want the backend documents updated and the change scoped to `backend/`, so that the design stays the source of truth.

#### Acceptance Criteria

1. THE change SHALL create or modify files only inside `backend/`, plus `docs/` status updates for TK-2.
2. THE `backend/design/` documents SHALL describe the new `make` targets, the Linter, the Doc_Generator and any new directories.
3. THE `backend/README.md` SHALL link to `backend/api/README.md` and `backend/api/openapi.yaml`.
4. THE change SHALL leave `.github/workflows/` unchanged, because wiring `make api-check` into the `backend-pr` workflow belongs to TK-8.
