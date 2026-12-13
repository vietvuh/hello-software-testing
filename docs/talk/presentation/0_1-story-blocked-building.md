# Go-live day: the building that could not get in

Let's start with a real production bug, to see why testing matters.

**A true story from my own project, 2022**

After **6 months** of development, we went live. The product had a protection against
attacks: **limit the requests coming from the same IP address**.

On go-live day, the requests from **a whole building** were blocked. Nobody there could use
the product.

<img src="../assets/blocked-building.svg" alt="Hundreds of users in one office building share one public IP address, so the rate limit blocks all of them, while a single user at home still gets in" width="960">

**Why one IP?** An office network usually sends everyone to the internet through one public
address (NAT). To our code, hundreds of people looked like **one very busy attacker**.

> Speaker note: show the story first and ask "What went wrong?" before the next slide.

> Speaker note: FOCUS, about 3 min. Ask "What went wrong?" and wait for the chat.

---

[← Previous](0_0-why-do-we-test.md) · [Agenda](AGENDA.md) · [Section 0](0_0-why-do-we-test.md) · [Next →](0_2-story-impact-and-root-cause.md) · 0.1
