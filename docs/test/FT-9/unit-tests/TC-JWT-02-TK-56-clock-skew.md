# TC-JWT-02 Clock skew at the edges of exp and nbf

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), FT-9 scope 2 (clock-skew allowance) |
| Requirement | REQ-APP-21 |
| Type | Boundary |
| Priority | Medium |
| Level | Unit |
| Automated test | `TestClockSkew` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** with skew `s` = 60 s (DEC-29) and a fixed clock: `exp` = now - `s` + 1 s and now - `s` - 1 s; `nbf` = now + `s` - 1 s and now + `s` + 1 s.
- **Expected result:** accepted, rejected, accepted, rejected (`401 ERR_ILLEGAL_TOKEN`).

Design: [test-design.md](../test-design.md).
