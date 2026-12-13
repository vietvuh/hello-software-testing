# Agenda

[Home](README.md)

| # | Segment | Minutes |
| --- | --- | --- |
| 0 | [Why do we test? A go-live story, and our example app](0_0-why-do-we-test.md) | 10 |
| 1 | [Testing in the Agile delivery flow](1_0-testing-in-agile-delivery.md) | 9 |
| 2 | [Test design and test cases (+ test patterns)](2_0-test-design-and-test-cases.md) | 20 |
| 3 | [Automation testing with Playwright and k6, short demo](3_0-automation-testing.md) | 17 |
| 4 | [Wrap-up, discussion and Q&A](4_0-wrap-up.md) | 19 |
|  | **Total** | **75** |

If a part runs long, cut its examples, never the discussion block.

## Pace

Every slide stays, but not every slide gets the same time. Each slide's speaker note gives its speed.

| Speed | What to do | Slides |
| --- | --- | --- |
| Focus (2 to 3 min) | Stop, ask, tell a story | 0.1, 1.3, 1.7, 2.2, 2.8, 3.2, 3.6 |
| Normal (about 1 min) | Explain the main point | 0.2, 0.3, 0.5, 1.2, 1.6, 2.3, 2.6, 2.9, 2.12, 3.3, 3.8, 4.3 |
| Fast (about 30 s) | One sentence, then move on | 0.4, 1.1, 1.4, 1.5, 2.1, 2.4, 2.5, 2.7, 2.10, 2.11, 2.13, 3.1, 3.4, 3.5, 3.7, 4.2 |

Demo (3.9): 8 minutes. Exercise (4.1): 5 minutes, run right after 2.8.

| Checkpoint | Finish by |
| --- | --- |
| Part 0 | 0:10 |
| Part 1 | 0:19 |
| Part 2 and the exercise | 0:39 |
| Part 3 and the demo | 0:56 |
| Takeaways, career and Q&A | 1:09 |
| Spare | 1:15 |

## [0. Why do we test?](0_0-why-do-we-test.md) (10 min)

- 0.1 [Go-live day: the building that could not get in](0_1-story-blocked-building.md)
- 0.2 [Impact and root cause](0_2-story-impact-and-root-cause.md)
- 0.3 [What is software testing, and why do we need it?](0_3-what-and-why.md)
- 0.4 [The example for this course](0_4-example-overview.md)
- 0.5 [What the example does](0_5-example-business.md)

## [1. Testing in the Agile delivery flow](1_0-testing-in-agile-delivery.md) (9 min)

- 1.1 [How testing fits into real development work](1_1-testing-in-daily-work.md)
- 1.2 [Before the sprint: from requirement to backlog](1_2-before-the-sprint.md)
- 1.3 [First: the team agrees on the feature](1_3-shared-understanding.md)
- 1.4 [Test cases are written before the code](1_4-test-cases-before-code.md)
- 1.5 [In the sprint: code, test, record](1_5-in-the-sprint.md)
- 1.6 [Testing does not stop: bugs, new cases, and after the sprint](1_6-testing-does-not-stop.md)
- 1.7 [Before going to production: which tests must run?](1_7-tests-before-production.md)

## [2. Test design and test cases](2_0-test-design-and-test-cases.md) (20 min)

### Test design

- 2.1 [Test design first, test cases second](2_1-test-design-before-test-cases.md)
- 2.2 [Why we need a test design: the Profile page](2_2-why-test-design-profile-page.md)
- 2.3 [Design is testable too](2_3-design-before-code.md)
- 2.4 [How do we write a test design?](2_4-how-to-write-a-test-design.md)
- 2.5 [A test design template](2_5-test-design-template.md)
- 2.6 [Example: The Profile page test design](2_6-profile-page-test-design.md)

### Test cases

- 2.7 [Test cases: start from the feature and its design](2_7-test-cases-from-feature-and-design.md)
- 2.8 [Normal, abnormal and boundary cases](2_8-normal-abnormal-boundary.md)
- 2.9 [Break the Acceptance Criteria into test cases](2_9-break-down-the-acceptance-criteria.md)
- 2.10 [The structure of a test case](2_10-test-case-structure.md)

### Testing methods: automated and manual

- 2.11 [From test case to automated test](2_11-from-test-case-to-automation.md)
- 2.12 [Why manual testing still matters](2_12-why-manual-testing.md)
- 2.13 [The output of testing: the test report](2_13-test-report.md)

## [3. Automation testing](3_0-automation-testing.md) (17 min)

- 3.1 [Why do we automate tests?](3_1-why-automate.md)
- 3.2 [Three levels of automated testing](3_2-three-levels.md)
- 3.3 [Unit tests: fast feedback for the developer](3_3-unit-tests.md)
- 3.4 [Test doubles: stubs and mocks](3_4-test-doubles.md)
- 3.5 [Functional testing: each service through its API](3_5-functional-testing.md)
- 3.6 [E2E testing: what the user sees](3_6-e2e-ui.md)
- 3.7 [E2E testing: a flow with redirects (OAuth2)](3_7-e2e-oauth2-flow.md)
- 3.8 [Performance and load testing](3_8-performance-and-load.md)
- 3.9 [Live demo, then the CI gate](3_9-demo-and-ci.md)

## [4. Wrap-up, discussion and Q&A](4_0-wrap-up.md) (19 min)

- 4.1 [Your turn (5 minutes)](4_1-discussion-exercise.md)
- 4.2 [Five takeaways](4_2-takeaways.md)
- 4.3 [Career angle and Q&A](4_3-career-and-qa.md)
