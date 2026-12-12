# End-to-end (UI) test cases

Browser journeys through the frontend and the real backend, tag `@e2e`. Automated in
`playwright/tests/e2e/`. Columns and rules: [test-cases/README.md](../README.md).

## Cases

No end-to-end test case is designed yet, so there is nothing to map. Add a section per
feature as its test design appears in `docs/test/`, using these columns:

| Test case | Behaviour | Priority | Spec file | Task | Status |
| --------- | --------- | -------- | --------- | ---- | ------ |

## Features that will need end-to-end cases

| Feature                                                                                                         | Behaviour                                    | Suite           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------- |
| [FT-4](../../../docs/epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md)              | Visitor sees the top bar and welcome message | public          |
| [FT-8](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) | Login and logout through Auth0               | public, secured |
| [FT-10](../../../docs/epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md)                        | Visitor cannot open the profile page         | public          |
| [FT-11](../../../docs/epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md)                    | Profile page shows the user's information    | secured         |
| [FT-12](../../../docs/epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md)                      | Signed-in landing page shows the greeting    | secured         |
| [FT-13](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md)            | Silent login after a reload                  | secured         |
