# The Profile page test design

From [FT-11 test design](../../test/FT-11/test-design.md): group the token's possible contents.

| What the token holds | The page must show | Case |
| --- | --- | --- |
| All information | Name, email, user ID | TC-PROF-01 |
| No picture | Initials | TC-PROF-02 |
| Picture link is broken | Initials | TC-PROF-04 |
| Information missing or blank | "Not provided" | TC-PROF-05 |
| Email verified or not | A matching badge | TC-PROF-06 |
| Very long or non-English values | Still readable | TC-PROF-07 |
| Logged out again | Nothing left on the page | TC-PROF-14 |

**Out of scope here:** who may open the page. That belongs to
[FT-10](../../test/FT-10/test-design.md).

---

[← Previous](17-choosing-test-cases.md) · [Agenda](AGENDA.md) · [Next →](19-test-cases-from-feature-and-design.md) · 18/33
