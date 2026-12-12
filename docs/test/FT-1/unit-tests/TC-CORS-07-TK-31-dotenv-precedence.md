# TC-CORS-07 Settings come from .env, and the environment wins

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), scenarios ".env file", "environment variable wins", "No .env file" |
| Requirement | REQ-APP-24 |
| Type | Positive |
| Priority | High |
| Level | Unit |
| Automated test | `TestLoadDotEnv` in `backend/internal/config/config_test.go` |

- **Preconditions:** the test runs in an empty temporary directory.
- **Test data:** `.env` with `CORS_ALLOWED_ORIGINS=http://a.test`, with the variable unset and set to
  `http://b.test`; and no `.env` at all.
- **Expected result:** `http://a.test`; then `http://b.test`; then the default `http://localhost:5173`.
