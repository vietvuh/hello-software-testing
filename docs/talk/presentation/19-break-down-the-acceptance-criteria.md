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

---

[← Previous](18-test-cases-from-feature-and-design.md) · [Agenda](AGENDA.md) · [Next →](20-test-case-structure.md) · 19/33
