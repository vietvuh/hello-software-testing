# TC-JWT-05 The handler receives sub and name

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Task / AC | [TK-56](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md), "Valid Auth0 token" (claims readable) |
| Requirement | REQ-APP-21 |
| Type | Positive |
| Priority | High |
| Level | Unit |
| Automated test | `TestUserClaims` in `backend/internal/auth/validator_test.go` |

- **Preconditions:** a test-generated RSA key and a stub JWKS served locally; the real Auth0 is never called.
- **Test data:** valid tokens with and without the claim `https://hello-software-testing/name`, and with it empty; and one token without `sub`.
- **Expected result:** the request context holds `sub`, and `Name` is the claim value; when the claim is absent or empty, `Name` is `sub`. The token without `sub` gives `401 ERR_ILLEGAL_TOKEN`.

Design: [test-design.md](../test-design.md).
