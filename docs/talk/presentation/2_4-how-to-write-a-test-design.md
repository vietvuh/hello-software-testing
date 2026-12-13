# How do we write a test design?

We have seen why we need a test design. Here are the steps to write one.

One test design **per feature**, written from the requirements, before the code.

| Step | Question to answer |
| --- | --- |
| 1. Scope | What is tested, and what is **not**? |
| 2. Test basis | Which documents say what is correct? (AC, API spec, pages) |
| 3. Dependencies | Which other features or settings can change the result? |
| 4. Techniques | Which inputs and states matter? |
| 5. Coverage | Does every AC have at least one test case? |
| 6. Open questions | What is unclear? **Ask, do not guess** |

Spend the most effort where a failure costs the most.

> Speaker note: FAST, about 30 s. One sentence, then move on.

---

[← Previous](2_3-design-before-code.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_5-test-design-template.md) · 2.4
