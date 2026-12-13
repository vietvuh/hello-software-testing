# Why do we automate tests?

We now know what to test. Running every case by hand again after every change does not scale,
so we let machines repeat it.

Automated tests can run on a schedule and on every important event:

| When | Where | What typically runs | The question |
| --- | --- | --- | --- |
| On every pull request | CI | Unit tests, lint | "Did my change break something?" |
| During the sprint (for example nightly) | dev | Functional and E2E tests | "Do the pieces still work together?" |
| Before a release | test environment | Full regression, performance and load | "Is this version safe to ship?" |
| After a release, then regularly | production | Health and smoke checks only | "Is it still working for users?" |

**The goal:** the system stays stable through development and maintenance, **year after year**.
The team that changes the code in year three may not be the team that wrote it; the tests
remember what must keep working.

> Speaker note: FAST, about 30 s. One sentence, then move on.

---

[← Previous](3_0-automation-testing.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_2-three-levels.md) · 3.1
