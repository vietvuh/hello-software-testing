# What the example does

Now that we have seen the parts, here is what a user can do with them.

<img src="../assets/ExampleForTesting.png" alt="Landing page of Hello Software Testing with a welcome message and a Login button" width="640">

| Page | Who | What happens |
| --- | --- | --- |
| **Landing page** | Everyone | A visitor sees a welcome message and a **Login** button. A signed-in user sees "Hello &lt;name&gt;", **Profile** and **Logout** |
| **Login with Auth0** | Visitor | The app sends the user to Auth0 to sign in, then back to the landing page |
| **Profile page** | Signed-in user | Shows the user's information, such as name, email and picture. A visitor is sent to Login |

**We will go through the concepts in this session using this example.**

> Question to keep in mind: what could go wrong on these three pages?

---

[← Previous](04-example-overview.md) · [Agenda](AGENDA.md) · [Next →](06-testing-in-daily-work.md) · 5/32
