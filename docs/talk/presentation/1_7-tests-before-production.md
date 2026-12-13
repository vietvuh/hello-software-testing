# Before going to production: which tests must run?

Before real users get the new version, we run several kinds of test. Think of checking a car
before a long trip: each check looks for a different problem.

**In every sprint, mostly by automated tests** (and run again on the release)

| Test | In plain words | In our example app |
| --- | --- | --- |
| **Smoke** | Does it even start? | The page opens and the backend answers its health check |
| **Functional** | Does each new feature do its job? | A signed-in user gets a greeting |
| **System (end-to-end)** | Do all the parts work together? | Log in with Auth0, see the greeting, log out |
| **Regression** | Does the old stuff still work? | After adding the Profile page, login still works |

**Extra checks before the release**

| Test | In plain words | In our example app |
| --- | --- | --- |
| **Security** | Can someone get in who should not? | A forged or missing token is rejected |
| **Performance and load** | Does it cope when many people come at once? | Everyone opens the app at 8:00 AM |
| **Acceptance (UAT)** | Is this what the user really needed? | The Product Owner tries it and says yes |

Automation does the repeating; **people** still judge acceptance and explore what nobody scripted.

**Ready for production** means these have run, and the team has looked at the results and
accepted any bug that is still open.

Remember our go-live story: *"many users behind one IP address"* was never tested.

> Speaker note: FOCUS, about 2.5 min. Checkpoint: Part 1 ends at 0:19.

---

[← Previous](1_6-testing-does-not-stop.md) · [Agenda](AGENDA.md) · [Section 1](1_0-testing-in-agile-delivery.md) · [Next →](2_0-test-design-and-test-cases.md) · 1.7
