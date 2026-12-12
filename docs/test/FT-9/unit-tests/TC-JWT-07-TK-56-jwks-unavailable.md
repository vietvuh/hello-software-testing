# TC-JWT-07 An Auth0 outage does not let a bad token in

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Illegal token" (unknown key); EP-4 risks |
| Requirement | REQ-APP-21 |
| Type | Negative |
| Priority | Medium |
| Level | Unit |
| Automated test | `TestKeyCache` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** the stub JWKS server is stopped: once after its keys were cached, once before any fetch.
- **Expected result:** cached keys still verify a valid token; with no keys the answer is `401 ERR_ILLEGAL_TOKEN`; public routes and start-up are not affected.

Design: [test-design.md](../test-design.md).
