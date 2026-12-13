# Executing tests, and patterns that last

1. **Manual first:** run the cases by hand, explore, then UAT with the PO.
2. **Then test as code:** automate stable, repeated, high-risk cases; review them in PRs.
3. **Run in CI:** every PR; a red suite blocks the merge.

| Automate | Keep manual |
| --- | --- |
| Repeated every sprint, high risk, stable UI/API | One-off checks, exploration, UX judgement |

**Defect lifecycle:** found -> logged with repro steps -> fixed -> retested -> closed.

**Test code patterns**

- Arrange, Act, Assert (Given, When, Then)
- Page Object Model
- Fixtures and test data builders; independent, repeatable tests
- Contract testing between microservices (for example Pact)

---

[← Previous](14-test-case.md) · [Agenda](AGENDA.md) · [Next →](16-playwright.md) · 15/22
