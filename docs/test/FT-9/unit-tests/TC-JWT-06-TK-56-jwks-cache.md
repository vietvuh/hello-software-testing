# TC-JWT-06 Signing keys are cached and refreshed on an unknown kid

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), FT-9 scope 2 (cached, refreshed) |
| Requirement | REQ-APP-21 |
| Type | Positive |
| Priority | High |
| Level | Unit |
| Automated test | `TestKeyCache` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** a stub JWKS server that counts requests: two valid requests with key A; then the stub rotates to key B and a token signed with B is sent.
- **Expected result:** one JWKS request for the two key A calls; a refresh for key B, and the token is accepted.

Design: [test-design.md](../test-design.md).
