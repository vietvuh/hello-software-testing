# Test cases: start from the feature and its design

From the **feature specification** and the **test design**, we now define the **test cases**.

**Feature** ([FT-4 landing page](../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md)):
a top bar with **Login**, and a welcome message from the backend.

**Test design** ([FT-4](../../test/FT-4/test-design.md)): the page moves between states.

```text
open / reload ─> LOADING ─> MESSAGE SHOWN
                    │
                    └─────> ERROR SHOWN ─ reload ─> LOADING
```

Each **arrow** and each kind of backend answer needs a test case.

---

[← Previous](2_6-profile-page-test-design.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_8-break-down-the-acceptance-criteria.md) · 2.7
