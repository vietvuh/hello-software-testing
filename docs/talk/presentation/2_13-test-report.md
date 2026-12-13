# The output of testing: the test report

Manual or automated, every test run ends in one result the whole team can read.

<img src="../assets/SoftwareTesting-Agile.OnSprint.png" alt="Backlog items are coded and tested; bugs that are found are recorded back into the backlog, and testing produces a test report" width="800">

**A real report from our example** (Playwright, silent login in three browsers):

<img src="../assets/TestReport.png" alt="Playwright HTML report of the silent login tests: most tests pass, TC-SILENT-13 in Chromium and TC-SILENT-12 in Firefox fail after 30 seconds" width="640">

| The report shows | The team then |
| --- | --- |
| Which test cases passed, by ID and browser | Knows what works |
| Which failed: two red lines | Records a bug in the backlog: [BUG-1](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login/BUG-1-secured-login-times-out.md) |
| How long each test took | Spots slow or stuck steps |

> Speaker note: FAST, about 30 s. One sentence, then move on. Checkpoint: Part 2 ends at 0:39. If you are late, skip the talking on 3.4 and 3.7, then shorten the demo.

---

[← Previous](2_12-why-manual-testing.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](3_0-automation-testing.md) · 2.13
