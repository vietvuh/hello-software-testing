<!-- This file is generated from api/openapi.yaml by 'make api-docs'. Do not edit it by hand. -->

> **Generated file.** Do not edit by hand. Change `api/openapi.yaml` and run `make api-docs`.

# Fixture API

Version: 1.2.3

Small spec used to test the generator.

## Servers

- `http://localhost:9000`

## Authentication

Operations marked "None" need no credentials.

- `bearerAuth`: http bearer, format JWT

## Operations

| Method | Path | Auth | Summary |
| --- | --- | --- | --- |
| GET | `/v0/open` | None (public) | Return a public message. |
| GET | `/v0/secret` | Required: `bearerAuth` (`Authorization: Bearer <token>`) | Return a secret. |

### `GET /v0/open`

Return a public message.

Needs no credentials.

Authentication: None (public)

Parameters: none.

Responses:

| Status | Description | Schema |
| --- | --- | --- |
| 200 | The message. | `Message` |
| 404 | Unknown path. | `Error` |

Example for 200:

```json
{
  "message": "Welcome"
}
```

Example for 404:

```json
{
  "error-code": "ERR_NOT_FOUND",
  "error-message": "Page not Found"
}
```

### `GET /v0/secret`

Return a secret.

Authentication: Required: `bearerAuth` (`Authorization: Bearer <token>`)

Parameters:

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| verbose | query | string | no | Add \| extra detail. |

Responses:

| Status | Description | Schema |
| --- | --- | --- |
| 200 | The secret. | `Message` |
| 401 | Token problem. | `Error` |
| 404 | Unknown path. | `Error` |

Example for 200:

```json
{
  "message": "Hello Jane"
}
```

Example for 401 (missing: No token):

```json
{
  "error-code": "ERR_MISSING",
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

## Error format

Shared error body.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `error-code` | string | yes | Machine-readable code. |
| `error-message` | string | yes | Human-readable text. |

### Error codes

| Error code | HTTP status | Error message |
| --- | --- | --- |
| `ERR_MISSING` | 401 | Token is missing |
| `ERR_NOT_FOUND` | 404 | Page not Found |
