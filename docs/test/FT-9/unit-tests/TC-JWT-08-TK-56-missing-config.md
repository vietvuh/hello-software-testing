# TC-JWT-08 Start-up fails without the Auth0 settings

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), FT-9 scope 7 |
| Requirement | REQ-APP-21 |
| Type | Negative |
| Priority | High |
| Level | Unit |
| Automated test | `TestFromEnvRequiresAuth0` in `backend/internal/config/config_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** `AUTH0_DOMAIN`, then `AUTH0_AUDIENCE`: unset, empty, only spaces.
- **Expected result:** configuration loading returns an error that names the variable.

Design: [test-design.md](../test-design.md).
