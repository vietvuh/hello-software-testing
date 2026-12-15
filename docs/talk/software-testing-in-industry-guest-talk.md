# Software Testing in Industry — Guest Talk Skeleton (RMIT)

Dec 1, 2026 · @Vu Hoang Viet

## Session overview

A 60-minute online talk, with a third of it kept for discussion, that follows one user story from requirement to automated test, showing where testing happens at every step of a Scrum project.

- **Audience:** IT & Software Engineering students, Hanoi and Saigon South campuses (RMIT)
- **Format:** online guest talk, Mon 14 Dec, 4:30 PM (tentative)
- **Running example:** one story used end to end, e.g. *"As a student, I want to enrol in a course so that it appears in my timetable"*

**Learning goals.** By the end, students can:

1. Explain where testing sits in each Scrum activity, not only after coding.
2. Derive test cases from an Epic, a Story and its Acceptance Criteria using standard design techniques.
3. Recognise when to use Playwright (functional/E2E) and k6 (performance), and read a basic script of each.

**Agenda**

| # | Segment | Minutes |
| --- | --- | --- |
| 0 | Intro: who I am, what our team builds, a production-bug story | 3 |
| 1 | Testing in the Agile delivery flow | 15 |
| 2 | Test design and test cases (+ test patterns) | 12 |
| 3 | Automation testing with frameworks: Playwright and k6, short demo | 10 |
| 4 | Wrap-up, discussion and Q&A | 20 |
|  | **Total** | **60** |

Timing rule: if a part runs long, cut its slide ideas or anecdote, never the discussion block.

## Part 1 — Testing in the Agile delivery flow (15 min)

Key message: in Scrum, testing is part of every stage and every event, owned by the whole team, not a phase after coding. A defect found at the requirement costs minutes; the same defect found in testing costs a sprint.

**Opening (2 min):** Waterfall puts one test phase after the build; Scrum tests inside every sprint. Shift-left: the earlier a defect is found, the cheaper the fix. Requirement review is the cheapest test you will ever run.

&#91;embedded content: delivery flow · 6 stages, a test activity at each\]

Walk the running example through each stage (about 11 min), naming the Scrum moment and who is involved:

| Stage | Scrum moment | Testing focus | Who |
| --- | --- | --- | --- |
| Requirement → BA | Backlog refinement (Three Amigos) | Testable acceptance criteria, risks, non-functional needs | PO, BA, Dev, QA |
| Tickets | Definition of Ready, sprint planning | No testable AC, no sprint; test tasks estimated with dev tasks | Whole team |
| Design | During the sprint | API and contract tests planned from the spec | Dev, QA |
| Coding / Unit test | Daily scrum, PR review | Unit tests owned by developers, run in CI on every PR | Dev |
| Testing | Sprint review, Definition of Done | Regression, E2E, UAT; demo = acceptance against AC | QA, PO |
| After the sprint | Retrospective | Escaped defects discussed and fed back into refinement | Whole team |

**Close (2 min)**

- **Test pyramid:** many unit tests, fewer integration/API tests, few E2E UI tests, with tools from your stack on each layer. Part 3 sits at the top.
- **Traceability:** Requirement → Epic → Story → AC → test case → test run → defect, all linked in Jira or a similar tool.
- **Industry example (anonymised):** in microservices, API and contract tests pay off more than UI tests; or a bug caught in refinement that saved a sprint.
- **Optional slide:** V-model next to a Scrum sprint loop, test activities marked on both.

## Part 2 — Test design and test cases (12 min)

Key message: test design works top-down from the Epic, and test cases work bottom-up from each ticket's AC. Both are reviewed before coding finishes.

### 2.1 Test design from Epics, Stories and Design

| Input | What QA derives | Output |
| --- | --- | --- |
| Epic | Scope, risks, business flows, non-functional needs (performance, security) | Test strategy / test plan for the Epic |
| Story | Scenarios: happy path, alternatives, negative paths | Test scenarios per story |
| Design (API spec, sequence diagrams, UI mockups) | Integration points, contracts, states, error codes | API/contract tests, state-based tests, UI checks |

Point to make: risk-based testing. Spend most effort where failure costs most (payment, auth, enrolment deadlines).

### 2.2 Test cases from Ticket and Acceptance Criteria

Walk through the running example live:

```gherkin
Scenario: Student enrols in a course with free seats
  Given I am logged in as a student
  And "SEF101" has 1 seat left
  When I enrol in "SEF101"
  Then the course appears in my timetable
  And the seat count becomes 0
```

| ID | Derived from | Type | Expected result |
| --- | --- | --- | --- |
| TC-01 | AC1 happy path | Positive | Enrolled, timetable updated |
| TC-02 | 0 seats left | Negative / boundary | "Course full" message, no enrolment |
| TC-03 | Timetable clash | Negative | Clash warning, enrolment blocked |
| TC-04 | Two students take the last seat at once | Concurrency | Exactly one succeeds |
| TC-05 | Session expired | Security | Redirect to login |

A good test case has: ID, link to ticket/AC, preconditions and test data, steps, expected result, priority.

### 2.3 Test execution

Execution moves from manual to test as code as the feature stabilises:

1. **Manual testing first:** when a story is first built, run its test cases by hand on the test/staging environment: AC checks, exploratory testing, then UAT with the PO. This finds usability issues and unexpected behaviour, and proves which cases are worth keeping.
2. **Then test as code:** stable, repeatable cases (happy paths, critical flows, regression) are automated and kept in the repo next to the app code, reviewed in PRs like any other code.
3. **Run in CI:** automated suites run on every PR and nightly; a red suite blocks the merge.

- **What to automate:** cases repeated every sprint, high-risk flows, stable UI/APIs. **Keep manual:** one-off checks, exploratory sessions, UX judgement.
- **Defect lifecycle:** found → logged with repro steps → fixed → retested → closed; link bugs to the story.
- **Report:** pass/fail per AC visible on the ticket; a story with a failing AC is not Done.

Bridge to Part 3: "Here is what test as code looks like."

### 2.4 Test patterns

**Test design techniques** (how to choose test cases)

- Equivalence partitioning and boundary value analysis (seats 0 / 1 / max)
- Decision tables (enrolment rules: prerequisite × seats × deadline)
- State transition (enrolment: Pending → Enrolled → Withdrawn)
- Pairwise / combinatorial (browser × role × campus)
- Error guessing and exploratory charters

**Test code patterns** (how to write tests that last)

- Arrange–Act–Assert / Given–When–Then
- Page Object Model (bridges to Playwright in Part 3)
- Test Data Builder / fixtures, with independent, repeatable tests
- Contract testing between microservices (e.g. Pact)

**Discussion exercise (run in the final block):** give students a story with 2 AC; ask them in chat for one boundary and one negative case.

## Part 3 — Automation testing with frameworks (10 min)

Key message: the test cases from Part 3 become code that runs on every pull request. Playwright checks that the feature works; k6 checks that it still works under load.

|  | Playwright | k6 |
| --- | --- | --- |
| Purpose | Functional and E2E testing (UI + API) | Performance and load testing |
| Language | TypeScript/JS (also Java, Python, .NET) | JavaScript scripts, Go engine |
| Answers | "Does the enrolment flow work?" | "Does it hold when 2,000 students enrol at 8:00 AM?" |
| Key features | Auto-wait, multi-browser, trace viewer, codegen | Virtual users, stages, thresholds, CI-friendly |
| Pyramid layer | Top (E2E) + API | Non-functional, across layers |

### 3.1 Functional and E2E with Playwright

TC-01 from Part 2 as code:

```typescript
import { test, expect } from '@playwright/test';

test('student enrols in a course with free seats', async ({ page }) => {
  await page.goto('/courses/SEF101');
  await page.getByRole('button', { name: 'Enrol' }).click();
  await expect(page.getByText('Enrolled')).toBeVisible();

  await page.goto('/timetable');
  await expect(page.getByRole('row', { name: /SEF101/ })).toBeVisible();
});
```

Talking points: role-based locators over CSS, Page Object Model for reuse, login once via `storageState`, trace viewer to debug CI failures, flaky tests and how to avoid them.

### 3.2 Performance with k6

Scenario: course registration opens, and every student hits the API at once.

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 200 },  // ramp up
    { duration: '3m', target: 200 },  // hold
    { duration: '1m', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% under 500 ms
    http_req_failed: ['rate<0.01'],    // under 1% errors
  },
};

export default function () {
  const res = http.get('https://test.example.edu/api/courses');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
```

Talking points: test types (smoke, load, stress, spike, soak), why p95 beats average, thresholds as pass/fail gates in CI, never load-test production without approval.

### 3.3 Live demo plan

1. Run the Playwright test headed; show it pass, then break the selector and open the trace viewer.
2. Run the k6 script against a local or demo API; read the summary (p95, error rate, threshold result).
3. Show both as steps in a CI pipeline (GitHub Actions or Azure DevOps) gating a merge.

Keep the demo to about 5 minutes: run Playwright live, show the k6 summary and CI run as screenshots. Backup: pre-recorded screen capture in case the demo or network fails.

## Wrap-up, discussion and Q&A (20 min)

Split: 6 min the Part 2 exercise in chat (one boundary and one negative case for a given story; review 2–3 answers live) → 2 min the assignment → 2 min takeaways → 10 min open Q&A, including the career angle.

**Assignment (2 min):** students write the test design and test cases for **Logout** in groups of 3 to 4 over 2 weeks: requirement review, state diagram and decision table, 12 to 20 test cases, traceability, a short manual run with a test report. Full brief: [docs/assignment/logout-test-design.md](../assignment/logout-test-design.md).

**Five takeaways (closing slide)**

1. Testing starts at the requirement, not after coding.
2. No testable Acceptance Criteria, no Ready story.
3. Design tests top-down from Epics; write cases bottom-up from AC.
4. Use techniques (boundaries, decision tables, states) to choose cases. Do not guess.
5. Automate what repeats: Playwright for behaviour, k6 for performance, both gated in CI.

**Career angle (1–2 min):** QA / SDET roles, skills to build (one language, Playwright, API testing, SQL, CI), and how good developers test their own code.

**Seed questions** if chat is quiet:

- How much testing does a developer do vs a QA engineer?
- How do you decide what to automate?
- Is AI changing how tests are written?
