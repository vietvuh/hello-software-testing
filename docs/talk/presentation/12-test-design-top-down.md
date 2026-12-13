# Part 2: Test design, top-down

| Input | What QA derives | In our project |
| --- | --- | --- |
| Epic | Scope, risks, test strategy | EP-4: main risk is **security** |
| Story or feature | Happy path, alternatives, negative paths | [FT-9 test design](../../test/FT-9/test-design.md) |
| Design (API spec, mockups) | Contracts, states, error codes | `openapi.yaml`, top bar states |

**Risk-based testing:** spend most effort where failure costs most.

Accept a token only if it is signed by **our** tenant, for **our** API, and **not expired**.

---

[← Previous](11-pyramid-and-traceability.md) · [Agenda](AGENDA.md) · [Next →](13-design-techniques.md) · 12/22
