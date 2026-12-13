# Live demo, then the CI gate

Let's watch the tests run, and see where they fit when code is merged.

**Demo (about 8 minutes)**

1. Start the app: `docker compose up --build`
2. Run a Playwright E2E test headed, and watch it pass:

   ```bash
   cd playwright && npx playwright test -g TC-LAND-08 --project=e2e-public --headed
   ```

3. Break a locator, run again, open the report and the trace: `npm run report`
4. Show the k6 summary (p95, error rate, thresholds) as a screenshot.

**In CI** (the pipeline design for this project; workflows not committed yet)

```text
Pull request ─> unit tests + lint ─> Playwright ─> red? no merge
Merge to main ─> build Docker image ─> push to ghcr.io
```

> Speaker note: record the demo beforehand as a backup. Take the k6 screenshot from a local run.

> Speaker note: DEMO, about 8 min. Follow one feature from requirement to AC, test case, Playwright test and report. CI and k6 are not in the repository yet: present them as the plan. Checkpoint: Part 3 ends at 0:56.

---

[← Previous](3_8-performance-and-load.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](4_0-wrap-up.md) · 3.9
