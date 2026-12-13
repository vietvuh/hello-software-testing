# Normal, abnormal and boundary cases

Before we write the cases, we make sure we look further than the happy path. For each behaviour,
we ask three questions.

| Kind | Question | Examples from our app |
| --- | --- | --- |
| **Normal** (positive) | Does it work with the expected input? | A valid token gets the greeting ([TC-GREET-01](../../test/FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md)). The welcome message uses the configured name ([TC-HELLO-02](../../test/FT-5/test-cases/TC-HELLO-02-TK-52-configured-name.md)). |
| **Abnormal** (negative) | Does it fail safely with wrong input? | No token or a malformed token is rejected ([TC-GREET-02](../../test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md), [06](../../test/FT-9/test-cases/TC-GREET-06-TK-56-malformed-token.md)). An empty name falls back to the default ([TC-HELLO-03](../../test/FT-5/test-cases/TC-HELLO-03-TK-52-default-name.md)). |
| **Boundary** | What happens right at the edge? | With 60 s of clock skew, a token expired 59 s ago is accepted and 61 s ago is rejected ([TC-JWT-02](../../test/FT-9/unit-tests/TC-JWT-02-TK-56-clock-skew.md)). |

**How to find them**

- **Group** similar inputs and pick one from each group (*equivalence partitioning*).
- **Test the edges** of every limit, just inside and just outside (*boundary value analysis*).
- **Follow the states**: what may happen before, during and after? (*state transition*)

> Speaker note: FOCUS, about 3 min. Next, run the exercise on slide 4.1, then come back to 2.9.

---

[← Previous](2_7-test-cases-from-feature-and-design.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_9-break-down-the-acceptance-criteria.md) · 2.8
