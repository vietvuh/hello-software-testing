# Assignment: test design and test cases for Logout

You are the tester in a Scrum team. The team has built **Logout** for the Hello Software
Testing app. Before it goes to production, the Product Owner wants a test design and a set of
test cases that anyone in the team can run.

| Item | Value |
| --- | --- |
| Subject | Logout ([REQ-APP-19](../requirements/functional.md), [FT-8](../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md)) |
| Team | Groups of 3 to 4 |
| Duration | 2 weeks |
| Hand-in | One folder of Markdown files (in a Git repository or zipped), or one PDF |
| Talk slides | [4.2 The assignment](../talk/presentation/4_2-assignment-logout.md), [4.3 What to hand in](../talk/presentation/4_3-assignment-hand-in.md) |

## The feature

**Story:** *As a signed-in user, I want to log out, so that nobody else using this browser can
act as me.*

What the team agreed (from FT-8, FT-10, FT-12 and FT-13):

1. When a user is signed in, the top bar shows **Profile** and **Logout** instead of **Login**.
2. Clicking **Logout** clears the tokens from memory and ends the user's Auth0 session.
3. The browser returns to the landing page `/`, which shows the welcome message and **Login**.
4. After logout, the Profile page `/#/profile` redirects to the Login page `/#/login`.
5. After logout, reloading the app does not sign the user in again by itself, and clicking
   **Login** shows the Auth0 login form again.
6. Tokens are never kept in `localStorage`, `sessionStorage`, IndexedDB or a cookie that
   JavaScript can read.

```gherkin
Scenario: Logout
  Given a user is signed in
  When they click "Logout"
  Then the tokens are cleared, the Auth0 session ends
  And they see the visitor landing page with "Login"

Scenario: After logout Profile is no longer reachable
  Given I was signed in and I log out
  When I open http://<frontend>/#/profile
  Then I am redirected to http://<frontend>/#/login
```

## What you do

| Part | Task | Marks |
| --- | --- | --- |
| A. Review the requirement | Write about 3 questions or gaps in the feature above. For each: why it matters for testing, and the answer you assume. | 15 |
| B. Test design | Follow the [test design template](../talk/presentation/2_5-test-design-template.md): scope, test basis, environment and test data, risks, techniques, coverage, not covered, open questions. Include a **UML state diagram** (visitor, signed in, logged out, and the pages) and a **decision table** (for example: which page you log out from × other tabs open × Auth0 reachable). | 30 |
| C. Test cases | 3 to 5 test cases in the [test case structure](../talk/presentation/2_10-test-case-structure.md). Include at least one normal, one abnormal and one boundary or security case ([normal, abnormal and boundary cases](../talk/presentation/2_8-normal-abnormal-boundary.md)). Someone else must be able to run each one without asking you. | 30 |
| D. Traceability | A table from each rule and Acceptance Criterion above to its test cases, and a list of what you do not cover, with the reason. | 10 |
| E. Run and plan | Run all your cases by hand on the app and write a short [test report](../talk/presentation/2_13-test-report.md). Record any bug you find. For every case, say: manual or automated, and at which level (unit, functional, E2E). | 10 |
| F. Reflection | Half a page: which failure of Logout would hurt users most, and which technique gave you the most useful cases. | 5 |
| Bonus | Automate about 3 of your cases with Playwright. | +10 |

## Where to start

- The app: [README](../../README.md) explains how to run it with Docker Compose. Your lecturer
  gives you the login of a test user.
- A worked example of the format: the
  [Profile page test design](../test/FT-11/test-design.md) and its
  [test cases](../test/FT-11/test-cases/).
- The team already has two Logout cases:
  [TC-LOGOUT-01](../test/FT-8/test-cases/TC-LOGOUT-01-TK-58-logout.md) and
  [TC-LOGOUT-02](../test/FT-8/test-cases/TC-LOGOUT-02-TK-58-auth0-session-ended.md). They test
  only the happy path. Your design must go further.

## What a good answer looks like

- Questions in Part A are precise ("What happens in a second tab that is still open?"), not
  general ("What about security?").
- The state diagram shows what happens **before, during and after** logout, on every page.
- Every case has one clear expected result: the exact page, text or request, never "works
  correctly".
- Both Acceptance Criteria have at least one case, and the rules you do not cover are listed
  under "Not covered" with a reason.
