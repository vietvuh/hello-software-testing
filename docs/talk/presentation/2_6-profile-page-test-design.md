# Example: The Profile page test design

> This is an **example of a test design**, following the template on the previous slide.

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

**How we chose these cases**

- **Group** similar inputs, one case each: picture present, missing, broken.
- **Test the edges:** with a limit of, say, 100 requests, try 100 and 101.
- **Follow the states:** after logout, is the data really gone?

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](2_5-test-design-template.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_7-test-cases-from-feature-and-design.md) · 2.6
