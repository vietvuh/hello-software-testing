# TK-18 API client and query client

| Field | Value |
| --- | --- |
| Issue | [#39](https://github.com/vietvuh/hello-software-testing/issues/39) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-12 |
| Depends on | TK-15 |
| Estimate | S |

## Description

- `src/api/client.ts`: thin `fetch` wrapper that builds URLs from `config.backendUrl`,
  parses JSON, maps the backend error body (`error-code`, `error-message`) to a typed
  `ApiError`, and accepts an optional bearer token (used by FT-8 / FT-12).
- `src/api/queryClient.ts`: TanStack Query client with sensible retry (no retry on 4xx)
  and stale times.
- No feature calls yet; FT-4 adds `/hello`.

## Acceptance criteria

```gherkin
Scenario: Uses the configured backend
  Given backendUrl is http://localhost:8000
  When the client requests /backend/v0/hello
  Then the request goes to http://localhost:8000/backend/v0/hello

Scenario: Error body is typed
  Given the backend answers 401 {"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}
  Then the client throws an ApiError with status 401 and code ERR_TOKEN_REQUIRED

Scenario: Bearer token
  Given a token is passed
  Then the request has "Authorization: Bearer <token>"
```
