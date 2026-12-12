# TC-JWT-04 The audience must contain our API

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (another audience) |
| Requirement | REQ-APP-21 |
| Type | Security |
| Priority | High |
| Level | Unit |
| Automated test | `TestAudience` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** correctly signed tokens with `aud`: our audience as a string; an array containing it; another string; an array without it; missing.
- **Expected result:** the first two are accepted; the others give `401 ERR_ILLEGAL_TOKEN`.

Design: [test-design.md](../test-design.md).
