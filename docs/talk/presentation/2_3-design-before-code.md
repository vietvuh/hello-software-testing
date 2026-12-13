# Design is testable too

A test design is built on the feature design, and that design can be checked too. Here is the greeting API.

Before coding, the team writes the **API contract** ([openapi.yaml](../../../backend/api/openapi.yaml)).

| Request to `/greeting` | Status | Body |
| --- | --- | --- |
| Valid token | 200 | `{"message": "Hello <name>"}` |
| No token | 401 | `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}` |
| Bad token | 401 | `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}` |

- Frontend and backend teams work in parallel against the same contract.
- QA writes API tests from the contract **before the code exists**.
- Questions found here ("is an empty `Bearer` missing or illegal?") cost almost nothing.

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](2_2-why-test-design-profile-page.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_4-how-to-write-a-test-design.md) · 2.3
