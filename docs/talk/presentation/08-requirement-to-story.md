# From requirement to testable story

**Requirement** ([REQ-APP-05](../../requirements/functional.md)): with a missing token,
`/greeting` returns `401` with `ERR_TOKEN_REQUIRED`.

```text
REQ-APP-05 -> EP-4 Authentication -> FT-9 Backend JWT verification -> TK-56
```

**Acceptance Criteria**
([FT-9](../../epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md)):

```gherkin
Scenario: Missing token
  When a client calls GET /backend/v0/greeting without an Authorization header
  Then the response is 401 with error-code ERR_TOKEN_REQUIRED

Scenario: Valid Auth0 token
  Given a test user's access token issued by our Auth0 tenant for our API
  When a client calls GET /backend/v0/greeting with it
  Then the request is not rejected (status is not 401)
```

**No testable AC, no Ready story.**

---

[← Previous](07-testing-at-every-stage.md) · [Agenda](AGENDA.md) · [Next →](09-design-before-code.md) · 8/22
