# TC-JWT-01 An expired token is rejected

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (expired) |
| Requirement | REQ-APP-21 |
| Type | Boundary |
| Priority | High |
| Level | Unit |
| Automated test | `TestExpiry` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** correctly signed tokens: `exp` 1 hour ahead; `exp` 1 hour ago; no `exp`.
- **Expected result:** accepted; `401 ERR_ILLEGAL_TOKEN`; `401 ERR_ILLEGAL_TOKEN`.

Design: [test-design.md](../test-design.md).
