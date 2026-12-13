# Why we need a test design: the Profile page

Here is an example of why that order matters, using a page from our application.

**The task looks easy:** "show the user's name and email on the Profile page."
Its first Acceptance Criteria give three checks: the information is shown, a missing picture
shows initials, and the raw token is not shown.

**But the page does not stand alone:**

```text
Auth0 set-up (FT-3)    what Auth0 knows and puts in the token
Login (FT-8, FT-13)    what the app asks for: openid profile email
Page guard (FT-10)     who is allowed to open the page
        └──────────>   Profile page (FT-11)
```

**A test design makes us ask, before any code:**

| Question | If nobody asks |
| --- | --- |
| Can a visitor open the page directly? | Private page open to everyone |
| Does the app ask Auth0 for the email? | Empty email on go-live |
| What if a user has no picture or name? | Broken or blank card |
| What is left on screen after logout? | The next person sees your data |

**Test cases check what we thought of. Test design is how we think of it.**

> Speaker note: FOCUS, about 3 min. Show the task first, ask "What could go wrong?", then reveal the table.

---

[← Previous](2_1-test-design-before-test-cases.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_3-design-before-code.md) · 2.2
