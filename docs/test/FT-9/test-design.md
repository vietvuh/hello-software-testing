# Test design: FT-9 Backend JWT verification with Auth0

| Field | Value |
| --- | --- |
| Feature | [FT-9](../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) |
| Tasks under test | [TK-56](../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md) OIDC integration and JWT verification |
| Requirements | REQ-APP-02, 04, 05, 06, 21 |
| Level | Functional API (black-box, over HTTP), tag `@api` |
| Test cases | [test-cases/](test-cases/); unit level: [unit-tests/](unit-tests/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [Token partitions](#token-partitions)
  - [Decision table](#decision-table)
  - [Expiry boundaries](#expiry-boundaries)
- [What black-box tests cannot reach](#what-black-box-tests-cannot-reach)
- [Coverage](#coverage)
- [Open questions](#open-questions)

## Scope

In:

- Which requests to `GET /backend/v0/greeting` are accepted, and the exact 401 answers (TK-56).
- The effect of authentication on methods, near-miss paths and CORS of that endpoint.

Out of scope:

- The signed-in page (FT-12).
- Login, logout and silent login in the browser (FT-8, FT-13).
- Auth0 tenant settings (FT-3) and performance (k6).

## Test basis

- [openapi.yaml](../../../backend/api/openapi.yaml): `GET /backend/v0/greeting`, `bearerAuth`,
  schema `Error`.
- [product.md](../../../.kiro/steering/product.md): "`GET /backend/v0/greeting`", "Not found", "CORS".
- [FT-9](../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md)
  and TK-56 Acceptance Criteria.
- [DEC-02, DEC-04, DEC-25, DEC-30](../../requirements/decisions.md).

## Test environment

- Public cases (TC-GREET-02 to 08, 11 to 13): the running backend on `http://localhost:8000`.
  No credentials; placeholder Auth0 settings are enough, because every token is rejected.
- Secured cases (TC-GREET-01, 09, 10): the backend set to the test tenant and the test user
  (TK-28). Tokens come from the `setup` project, which logs in to Auth0 without the frontend
  (DEC-30).

## Techniques

### Token partitions

| Partition | Examples | Class | Cases |
| --- | --- | --- | --- |
| No token | no header, bare `Bearer`, token in query or cookie | missing | TC-GREET-02, 03, 04 |
| Wrong scheme | `Basic`, `Token`, none | illegal | TC-GREET-05 |
| Not a JWT | wrong number of parts, not base64, two words, very long | illegal | TC-GREET-06 |
| Signature not ours | other key, `none`, `HS256`, changed token | illegal | TC-GREET-07, 08, 09 |
| Claims not for us | audience, issuer, expired | illegal | TC-GREET-10, TC-JWT-01 to 04 |
| Valid | access token of our tenant for our API | valid | TC-GREET-01 |

### Decision table

Rules are checked in order; `-` means the condition is not reached.

| Condition | R1 | R2 | R3 | R4 | R5 | R6 |
| --- | --- | --- | --- | --- | --- | --- |
| Bearer token or other scheme sent | no | yes | yes | yes | yes | yes |
| Scheme is `Bearer`, well-formed JWT | - | no | yes | yes | yes | yes |
| RS256 signature with a tenant key | - | - | no | yes | yes | yes |
| Issuer and audience are ours | - | - | - | no | yes | yes |
| Within `nbf` and `exp` | - | - | - | - | no | yes |
| **Status** | 401 | 401 | 401 | 401 | 401 | 200 |
| **error-code** | `ERR_TOKEN_REQUIRED` | `ERR_ILLEGAL_TOKEN` | `ERR_ILLEGAL_TOKEN` | `ERR_ILLEGAL_TOKEN` | `ERR_ILLEGAL_TOKEN` | - |

Each column is a rule: one combination of answers, with the result it must give. Every rule
needs at least one test.

| Rule | The request | Result | Test cases |
| --- | --- | --- | --- |
| R1 No token | No `Authorization` header, an empty one, or `Bearer` with nothing after it | `401 ERR_TOKEN_REQUIRED` | TC-GREET-02, 03, 04 |
| R2 Not a bearer JWT | Another scheme, or `Bearer` followed by something that is not a well-formed JWT | `401 ERR_ILLEGAL_TOKEN` | TC-GREET-05, 06 |
| R3 Signature not ours | A JWT that is unsigned, uses another algorithm or key, or was changed | `401 ERR_ILLEGAL_TOKEN` | TC-GREET-07, 08, 09 |
| R4 Not for us | Signed by our tenant, but the issuer or audience is wrong | `401 ERR_ILLEGAL_TOKEN` | TC-GREET-10, TC-JWT-03, 04 |
| R5 Outside its time | Issuer and audience are ours, but the token is expired or not yet valid | `401 ERR_ILLEGAL_TOKEN` | TC-JWT-01, 02 |
| R6 Valid | Every check passes | `200` | TC-GREET-01, TC-JWT-05 |

A valid token also needs a `sub` claim (DEC-29). The table leaves it out to stay readable;
TC-JWT-05 covers it.

### Expiry boundaries

| Point | Result | Case |
| --- | --- | --- |
| `exp` well ahead | accepted | TC-JWT-01 |
| `exp` just inside the skew allowance | accepted | TC-JWT-02 |
| `exp` just past the skew allowance | illegal | TC-JWT-02 |
| `exp` long past | illegal | TC-JWT-01 |

## What black-box tests cannot reach

A test cannot sign a token with the tenant's private key. So a correctly signed token with a
chosen `exp`, `iss` or `aud` exists only in unit tests with a stub JWKS (TC-JWT). One
exception is free: the ID token of a real login is correctly signed but has another audience
(TC-GREET-10). This is the test pyramid at work: the claim rules are checked at unit level,
the wiring and the contract at API level.

## Coverage

| Source | Acceptance criterion or rule | Test cases |
| --- | --- | --- |
| FT-9 | "Missing token" | TC-GREET-02, 04, 11 |
| FT-9 | "Empty bearer" | TC-GREET-03 |
| FT-9 | Illegal: malformed string | TC-GREET-06 |
| FT-9 | Illegal: "Basic" scheme | TC-GREET-05 |
| FT-9 | Illegal: signed by another key | TC-GREET-07, 08, 09 |
| FT-9 | Illegal: expired | TC-JWT-01, 02 |
| FT-9 | Illegal: another audience | TC-GREET-10, TC-JWT-04 |
| FT-9 | Illegal: another issuer | TC-JWT-03 |
| FT-9 | "Valid Auth0 token" | TC-GREET-01, TC-JWT-05 |
| FT-9 | "Public APIs need no token" | TC-HELLO-05, TC-HEALTH-05 (existing) |
| TK-56 | "Missing Auth0 settings" | TC-JWT-08 |
| TK-56 | "Auth0 cannot be reached" | TC-JWT-07 |
| TK-56 | "Not-found rules are unchanged" | TC-GREET-12, 13 |
| FT-9 scope 2 | Key cache and refresh | TC-JWT-06 |
| product.md | "CORS" | TC-GREET-11 |
| backend design | Tokens are never logged | TC-JWT-09 |

## Open questions

None. The clock skew (60 s), the letter case of `Bearer`, the empty header and the missing
`sub` are decided in [DEC-29](../../requirements/decisions.md). The header rules are checked
by the middleware unit test.
