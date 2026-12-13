# Which cases do we pick? Use techniques, do not guess

We cannot try every possible user. Three simple techniques choose a few cases that matter.

**1. Group similar inputs** (equivalence partitioning): one case per group.

| The user's picture | The Profile page shows | Case |
| --- | --- | --- |
| Present and loads | The picture | TC-PROF-03 |
| Not there | Initials | TC-PROF-02 |
| Link is broken | Initials | TC-PROF-04 |

**2. Test the edges** (boundary value analysis). In our go-live story, with a limit of, say,
100 requests per IP: try **100** and **101**.

**3. Follow the states** (state transition): this is where leftover data hides.

```text
Signed out ──login──> Signed in: Profile shows my data ──logout──> Signed out: data gone?
```

Then add **experience**: "what if the name contains HTML?" (TC-PROF-08).

---

[← Previous](16-test-design-template.md) · [Agenda](AGENDA.md) · [Next →](18-profile-page-test-design.md) · 17/33
