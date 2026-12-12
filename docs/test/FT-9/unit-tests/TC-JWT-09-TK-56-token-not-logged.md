# TC-JWT-09 Tokens are never written to the log

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), backend design "Tokens are never logged" |
| Requirement | REQ-APP-21 |
| Type | Security |
| Priority | Medium |
| Level | Unit |
| Automated test | `TestTokenIsNotLogged` in `backend/internal/server/server_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** one accepted and one rejected request, with a captured logger.
- **Expected result:** no log line contains the token or the `Authorization` header.

Design: [test-design.md](../test-design.md).
