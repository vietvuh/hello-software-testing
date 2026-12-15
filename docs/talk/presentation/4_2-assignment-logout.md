# Assignment: test design and test cases for Logout

Now you do the whole job for one real feature of our example: **Logout**.

**Story:** *As a signed-in user, I want to log out, so that nobody else using this browser can
act as me.*

```gherkin
Scenario: Logout
  Given a user is signed in
  When they click "Logout"
  Then the tokens are cleared, the Auth0 session ends
  And they see the visitor landing page with "Login"
```

**Your steps, as the tester of the team**

1. **Review** the requirement: what is unclear or missing?
2. **Design** the tests: a state diagram and a decision table, with the template from 2.5.
3. **Write** 12 to 20 test cases: normal, abnormal, boundary and security.
4. **Run** some of them on the app and report what you find.

> Speaker note: the team has only two Logout cases today, both happy paths. Hint at what is
> missing without giving it away: "What about a second tab? The Back button?"

---

[← Previous](4_1-discussion-exercise.md) · [Agenda](AGENDA.md) · [Section 4](4_0-wrap-up.md) · [Next →](4_3-assignment-hand-in.md) · 4.2
