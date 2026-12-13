# TC-JWT-03 Only our tenant is an accepted issuer

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (another issuer) |
| Requirement | REQ-APP-21 |
| Type | Security |
| Priority | High |
| Level | Unit |
| Automated test | `TestIssuer` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** correctly signed tokens with `iss`: `https://<domain>/`; `https://<domain>` (no slash); `https://other.example/`; missing.
- **Expected result:** the first is accepted; the others give `401 ERR_ILLEGAL_TOKEN`.

Design: [test-design.md](../test-design.md).
