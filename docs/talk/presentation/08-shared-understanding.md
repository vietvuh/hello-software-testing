# First: the team agrees on the feature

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

**No testable AC, no sprint.**

---

[← Previous](07-before-the-sprint.md) · [Agenda](AGENDA.md) · [Next →](09-test-design-before-test-cases.md) · 8/29
