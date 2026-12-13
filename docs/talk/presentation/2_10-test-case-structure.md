# The structure of a test case

We now have a list of test cases. Let's open one and see what is inside.

[TC-LAND-01](../../test/FT-4/test-cases/TC-LAND-01-TK-54-visitor-sees-welcome.md):
a visitor sees the top bar and the welcome message

| Part | Content |
| --- | --- |
| ID and links | TC-LAND-01, FT-4, TK-54, AC "Visitor sees the welcome message" |
| Type / Priority | Positive / High |
| Preconditions | Frontend running; the backend answer is stubbed |
| Test data | `200 {"message": "Welcome to Hello Testing"}` |
| Steps | 1. Open `/` |
| Expected result | Heading is the message; **Login** shown; no alert, no loading |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` |

Someone else must be able to run it **without asking you**.

> Speaker note: FAST, about 30 s. One sentence, then move on.

---

[← Previous](2_9-break-down-the-acceptance-criteria.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_11-from-test-case-to-automation.md) · 2.10
