# Design is testable too

Before coding, the team writes the **API contract** ([openapi.yaml](../../../backend/api/openapi.yaml)).

| Request to `/greeting` | Status | Body |
| --- | --- | --- |
| Valid token | 200 | `{"message": "Hello <name>"}` |
| No token | 401 | `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}` |
| Bad token | 401 | `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}` |

- Frontend and backend teams work in parallel against the same contract.
- QA writes API tests from the contract **before the code exists**.
- Questions found here ("is an empty `Bearer` missing or illegal?") cost almost nothing.

---

[← Previous](12-test-design-before-test-cases.md) · [Agenda](AGENDA.md) · [Next →](14-how-to-write-a-test-design.md) · 13/34
