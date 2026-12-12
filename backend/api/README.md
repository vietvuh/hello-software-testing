<!-- This file is generated from api/openapi.yaml by 'make api-docs'. Do not edit it by hand. -->

> **Generated file.** Do not edit by hand. Change `api/openapi.yaml` and run `make api-docs`.

# Hello Software Testing Backend API

Version: 0.1.0

Backend API of the hello-software-testing teaching example.
All routes live under `/backend/v0`. All bodies are JSON.

Any unknown path or unsupported HTTP method under `/backend/*` returns
`404 Not Found` with the shared `NotFound` response
(`ERR_NOT_FOUND`, "Page not Found").

Exception: `OPTIONS` on a known path returns `204 No Content` with no body, for the
CORS preflight.

CORS: a preflight gets `204` on any path. Only origins listed in
`CORS_ALLOWED_ORIGINS` get the `Access-Control-Allow-*` headers.

## Servers

- `http://localhost:8000`

## Authentication

Operations marked "None" need no credentials.

- `bearerAuth`: http bearer, format JWT

## Operations

| Method | Path | Auth | Summary |
| --- | --- | --- | --- |
| GET | `/backend/v0/greeting` | Required: `bearerAuth` (`Authorization: Bearer <token>`) | Return a greeting for the signed-in user. |
| GET | `/backend/v0/health` | None (public) | Report whether the service is up. |
| GET | `/backend/v0/hello` | None (public) | Return the welcome message. |

### `GET /backend/v0/greeting`

Return a greeting for the signed-in user.

Private endpoint. Requires `Authorization: Bearer <token>` with a valid Auth0 access token.

Responds with `ERR_ILLEGAL_TOKEN` when the token is bad: bad signature, expired,
wrong issuer, wrong audience, malformed, or wrong scheme.

Responds with `ERR_TOKEN_REQUIRED` when the token is missing: no
`Authorization` header, or an empty bearer.

Authentication: Required: `bearerAuth` (`Authorization: Bearer <token>`)

Parameters: none.

Responses:

| Status | Description | Schema |
| --- | --- | --- |
| 200 | Greeting with the user name taken from the token. | `Message` |
| 401 | Token is missing or illegal. | `Error` |
| 404 | Unknown path or unsupported HTTP method under `/backend/*`. | `Error` |

Example for 200:

```json
{
  "message": "Hello Jane Doe"
}
```

Example for 401 (illegalToken: Bad signature, expired, wrong issuer or audience, malformed, or wrong scheme.):

```json
{
  "error-code": "ERR_ILLEGAL_TOKEN",
  "error-message": "Token is illegal"
}
```

Example for 401 (tokenRequired: No header or empty bearer.):

```json
{
  "error-code": "ERR_TOKEN_REQUIRED",
  "error-message": "Token is missing"
}
```

Example for 404:

```json
{
  "error-code": "ERR_NOT_FOUND",
  "error-message": "Page not Found"
}
```

### `GET /backend/v0/health`

Report whether the service is up.

Public endpoint. Returns 200 while the service is up.

Authentication: None (public)

Parameters: none.

Responses:

| Status | Description | Schema |
| --- | --- | --- |
| 200 | Service is up. | `Health` |
| 404 | Unknown path or unsupported HTTP method under `/backend/*`. | `Error` |

Example for 200:

```json
{
  "status": "UP"
}
```

Example for 404:

```json
{
  "error-code": "ERR_NOT_FOUND",
  "error-message": "Page not Found"
}
```

### `GET /backend/v0/hello`

Return the welcome message.

Public endpoint. Returns a welcome message containing the application name (setting APP_NAME, default "Hello Software Testing").

Authentication: None (public)

Parameters: none.

Responses:

| Status | Description | Schema |
| --- | --- | --- |
| 200 | Welcome message. | `Message` |
| 404 | Unknown path or unsupported HTTP method under `/backend/*`. | `Error` |

Example for 200:

```json
{
  "message": "Welcome to Hello Software Testing"
}
```

Example for 404:

```json
{
  "error-code": "ERR_NOT_FOUND",
  "error-message": "Page not Found"
}
```

## Error format



| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `error-code` | string | yes | Machine-readable error code. |
| `error-message` | string | yes | Human-readable error message. |

### Error codes

| Error code | HTTP status | Error message |
| --- | --- | --- |
| `ERR_ILLEGAL_TOKEN` | 401 | Token is illegal |
| `ERR_NOT_FOUND` | 404 | Page not Found |
| `ERR_TOKEN_REQUIRED` | 401 | Token is missing |
