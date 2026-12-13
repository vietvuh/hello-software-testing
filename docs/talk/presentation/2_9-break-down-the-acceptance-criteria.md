# Break the Acceptance Criteria into test cases

With the feature and its states clear, we turn each Acceptance Criterion into test cases.

| Acceptance criterion | Test cases | Type |
| --- | --- | --- |
| Visitor sees the welcome message | TC-LAND-01 | Positive |
| A loading indicator is shown | TC-LAND-02 | State |
| Backend unavailable shows a friendly message | TC-LAND-03 | Negative |
| Unusable answer shows the same message | TC-LAND-04 | Negative |
| Reload recovers after a failure | TC-LAND-05 | Recovery |
| The configured backend is called | TC-LAND-06 | Positive |
| The message is shown as plain text | TC-LAND-07 | Security |

**One AC can need several cases**, and every AC needs at least one.

All cases: [docs/test/FT-4/test-cases](../../test/FT-4/test-cases/)

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](2_8-normal-abnormal-boundary.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_10-test-case-structure.md) · 2.9
