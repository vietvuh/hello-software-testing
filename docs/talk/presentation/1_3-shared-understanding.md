# First: the team agrees on the feature

The first step of that preparation is not a test: it is a shared understanding.

Before anyone writes code, the whole team must **understand** the feature and **agree** on it.

Agreement is written as **Acceptance Criteria (AC)**. From our example app:

```gherkin
Scenario: Greeting for a signed-in user
  Given I am signed in as "Test Student"
  When I open the landing page
  Then the page shows "Hello Test Student"
  And the top bar shows "Profile" and "Logout" and no "Login"
```

If two people read a story in two ways, one of them will build or test the **wrong thing**.

**Test design first, test cases second:** the team first decides **what** to test from the
feature requirements, then writes the cases. More in Part 2.

**No testable AC, no sprint.**

> Speaker note: FOCUS, about 2.5 min.

---

[← Previous](1_2-before-the-sprint.md) · [Agenda](AGENDA.md) · [Section 1](1_0-testing-in-agile-delivery.md) · [Next →](1_4-test-cases-before-code.md) · 1.3
