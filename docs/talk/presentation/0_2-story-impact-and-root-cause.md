# Impact and root cause

The story did not end with blocked users. Here is what it cost, and why it happened.

## Impact

- The product was switched to **Maintenance** immediately, **on go-live day**.
- The bug had to be fixed **urgently**, under pressure.

## Root cause

1. The protection was **written in application code**, instead of using a professional
   firewall.
2. **Testing did not cover this case:** many real users behind one IP address.

## What a test could have asked

| Question | Kind of test |
| --- | --- |
| What happens at the limit, and one request above it? | Boundary |
| What if 500 users share one IP address? | Negative, real-life scenario |
| Does the site still work at go-live traffic? | Performance and load |

**The code did what it was written to do. Nobody tested whether that was right.**

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](0_1-story-blocked-building.md) · [Agenda](AGENDA.md) · [Section 0](0_0-why-do-we-test.md) · [Next →](0_3-what-and-why.md) · 0.2
