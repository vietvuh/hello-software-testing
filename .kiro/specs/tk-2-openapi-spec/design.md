# Design Document

## Overview

TK-2 adds the API contract files to the backend and the make targets that keep them valid and in sync.

| Deliverable | Path | Notes |
| --- | --- | --- |
| OpenAPI 3.1 spec | `backend/api/openapi.yaml` | Hand-written, source of truth for the contract |
| Lint config | `backend/api/redocly.yaml` | Redocly CLI rules |
| Markdown generator | `backend/cmd/apidocs/` | Small Go program, no templates engine beyond `text/template` |
| Generated docs | `backend/api/README.md` | Output of `make api-docs`, never edited by hand |
| Make targets | `backend/Makefile` | `api-lint`, `api-docs`, `api-check`; `ci` runs `api-check` |

Design decisions:

- **Lint tool: Redocly CLI**, run with `npx --yes @redocly/cli@<pinned> lint`. It supports OpenAPI 3.1, needs no install beyond Node (present on GitHub runners), and allows custom assertions, which covers "every response has an example". Spectral is the alternative; it has no built-in rule that requires examples and its rulesets are longer to write.
- **Markdown generator: own Go program** instead of an npm tool. Common npm generators (e.g. widdershins) target OpenAPI 3.0 and add a second dependency tree. A generator of about 200 lines in the repo is pinned by definition, gives byte-identical output (Req 8.5, 8.7) and can be read by students. It reuses the Go toolchain already required by `make ci`.
- **YAML parsing**: `go.yaml.in/yaml/v3` (maintained successor of `gopkg.in/yaml.v3`). One new dependency, added to `go.mod`.
- **Sync check** compares regenerated output with the committed file, so no git state is needed and the working tree stays untouched (Req 9.4).
- **No workflow edits** in this task. `make ci` already runs in `backend-pr` after TK-8, so adding `api-check` to `ci` is enough.

## Architecture

```mermaid
flowchart LR
    Y[backend/api/openapi.yaml] -->|make api-lint| L[Redocly CLI + redocly.yaml]
    Y -->|make api-docs| G[cmd/apidocs]
    G --> R[backend/api/README.md]
    Y -->|make api-check| T[generate to temp file]
    T --> D{diff with committed README.md}
    R --> D
    D -->|equal| OK[exit 0]
    D -->|different| F[exit 1: run make api-docs]
```

`make api-check` = `api-lint` + doc diff. `make ci` = `tidy lint test vuln build api-check`.

## Components and Interfaces

### 1. `backend/api/openapi.yaml`

```yaml
openapi: 3.1.0
info: { title: Hello Software Testing Backend API, version: 0.1.0, description: ... }
servers: [{ url: http://localhost:8000 }]
tags: [Public, Private, Operations]
paths:
  /backend/v0/hello:    get: { operationId: getHello, tags: [Public], ... }
  /backend/v0/greeting: get: { operationId: getGreeting, tags: [Private], security: [{ bearerAuth: [] }], ... }
  /backend/v0/health:   get: { operationId: getHealth, tags: [Operations], ... }
components:
  securitySchemes: { bearerAuth: { type: http, scheme: bearer, bearerFormat: JWT } }
  schemas: { Message, Health, Error }
  responses: { NotFound }
```

Each operation lists `200` (and `401` for greeting) plus `404: $ref NotFound`. Examples use the `examples` map with named entries (`tokenRequired`, `illegalToken`). The 404 example lives in `components/responses/NotFound`. Error `error-code` carries an `enum` of the three codes. Top-level `security` is omitted so public operations stay open (Req 6.5).

Deliberate choice: only `404` and `401` are documented as errors, matching `product.md`. No `405`, because the backend maps 405 to 404.

### 2. `backend/api/redocly.yaml`

```yaml
extends: [recommended]
rules:
  rule/response-has-example:       # custom assertion, severity error
    subject: { type: MediaType, filterInParentKeys: [200, 401, 404] }
    assertions: { requireAny: [example, examples] }
    severity: error
  operation-operationId-unique: error
  operation-4xx-response: error
  no-unused-components: error
```

The exact assertion syntax is verified against the pinned Redocly version during implementation. The pinned version is a Makefile variable `REDOCLY_VERSION`, mirroring `GOLANGCI_LINT_VERSION`.

### 3. `backend/cmd/apidocs`

Interface: `go run ./cmd/apidocs -in api/openapi.yaml -out api/README.md`. With `-out -` it writes to stdout (used by `api-check`).

| Unit | Responsibility |
| --- | --- |
| `load(path) (*Doc, error)` | Parse YAML into small structs/maps |
| `resolve(ref) (node, error)` | Resolve local `#/components/...` refs only; unknown ref is an error |
| `render(*Doc) ([]byte, error)` | Produce Markdown with `text/template`, operations sorted by path then method, map keys sorted, LF endings, no timestamps |
| `main` | Flags, file I/O, non-zero exit on error |

Markdown layout: generated-file notice, title and description, servers, authentication, a summary table (method, path, auth, summary), one section per operation (description, auth, parameters, a responses table with status and schema, example bodies in `json` fences), then an Error format section with the field table and error-code table.

### 4. Makefile additions

```make
REDOCLY_VERSION := <pinned>
.PHONY: api-lint api-docs api-check
api-lint:
	npx --yes @redocly/cli@$(REDOCLY_VERSION) lint --config api/redocly.yaml api/openapi.yaml
api-docs:
	go run ./cmd/apidocs -in api/openapi.yaml -out api/README.md
api-check: api-lint
	@go run ./cmd/apidocs -in api/openapi.yaml -out - | diff -u api/README.md - \
	  || (echo "api/README.md is out of date: run 'make api-docs'" >&2; exit 1)
ci: tidy lint test vuln build api-check
```

### 5. Documentation updates

`backend/design/tech.md` (commands table, API contract row), `backend/design/design.md` (layout: `cmd/apidocs`, `api/redocly.yaml`), and `backend/README.md` (links to the spec and the generated Markdown).

## Data Models

The generator reads only the subset of OpenAPI the spec uses:

```go
type Doc struct {
	Info       Info
	Servers    []Server
	Paths      map[string]map[string]Operation // path -> method -> operation
	Components Components
}
type Operation struct {
	OperationID, Summary, Description string
	Tags       []string
	Security   []map[string][]string
	Parameters []Parameter
	Responses  map[string]Response // status -> response (may be a $ref)
}
type Response struct {
	Ref, Description string
	Content map[string]MediaType // media type -> schema and examples
}
```

Schemas are rendered as property tables (name, type, required, description, enum). Only object, string and enum schemas are supported; anything else makes the generator fail loudly instead of printing wrong docs.

## Error Handling

| Situation | Behavior |
| --- | --- |
| `openapi.yaml` missing or invalid YAML | Generator prints the error to stderr, exit 1 |
| Unresolvable or non-local `$ref` | Generator exit 1 naming the ref |
| Unsupported schema construct | Generator exit 1 naming the location |
| Lint error | `make api-lint` exits non-zero with Redocly's report |
| README out of date | `make api-check` prints a diff and "run make api-docs", exit 1 |
| Node or `npx` missing | `make api-lint` fails with the shell error; documented in `backend/README.md` |

## Testing Strategy

Property-based testing does not apply: the spec is declarative YAML, and the generator is a small deterministic transformation over one fixed document. Example-based tests are clearer for students, so this design has no Correctness Properties section.

- **Generator unit tests** (`cmd/apidocs/main_test.go`, table-driven): render a small fixture spec in `testdata/` and compare with a golden Markdown file; unresolved `$ref` and unsupported schema return errors; two runs on the same input are byte-identical; output has no `\r` and contains the generated-file notice.
- **Contract test** (`cmd/apidocs` or `internal/...` test, using the same YAML loader): load the real `api/openapi.yaml` and assert the exact paths and methods, status codes, field names, error codes and messages from `product.md`, `security` only on `/greeting`, and an example on every response. This gives requirement 6 an automated check in `go test` without Node.
- **Lint** (`make api-lint`) validates structure and the "response has example" rule. A negative check is done once by hand during implementation (remove an example, expect non-zero).
- **Sync check**: `make api-check` run on the committed files exits 0; after editing the spec without regenerating, it exits non-zero.
- **Gate**: `make ci` runs all of the above.
