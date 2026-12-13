# Testing does not stop: bugs, new cases, and after the sprint

A tested feature is not the end of testing. It goes on during and after the sprint.

```text
Find  ─>  Record in backlog  ─>  Plan into a sprint  ─>  Fix  ─>  Test again
```

**Not every bug must be fixed in this sprint.** The team decides: **fix now** (main flow or
security broken, many users hit, no workaround) or **plan for later**. Real example:
[BUG-1](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login/BUG-1-secured-login-times-out.md),
recorded with steps and evidence, priority Medium.

**Testing finds new test cases.** Cases written before coding are not enough. What if I press
the button twice? Go **Back** after logout? Lose the network halfway? People meet the real
world and notice what the design missed.

**After the sprint, testers keep watching** the whole product: find remaining issues, add test
cases to the backlog, and **raise concerns** to the team. In our go-live story, *"what if many
users share one IP?"* could have changed the day.

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](1_5-in-the-sprint.md) · [Agenda](AGENDA.md) · [Section 1](1_0-testing-in-agile-delivery.md) · [Next →](1_7-tests-before-production.md) · 1.6
