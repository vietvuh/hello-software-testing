# Choosing cases: use techniques, do not guess

**Equivalence partitioning:** one test per class of input, not one per value.

| Token partition | Example | Result |
| --- | --- | --- |
| Missing | no header, bare `Bearer` | `ERR_TOKEN_REQUIRED` |
| Wrong scheme | `Basic ...` | `ERR_ILLEGAL_TOKEN` |
| Not a JWT | `not-a-jwt` | `ERR_ILLEGAL_TOKEN` |
| Signature not ours | another key, changed token | `ERR_ILLEGAL_TOKEN` |
| Claims not for us | wrong audience, expired | `ERR_ILLEGAL_TOKEN` |
| Valid | our token for our API | `200` |

**Other techniques**

- **Boundary value analysis:** 59 s and 61 s around the 60 s skew.
- **Decision table:** check rules in order (scheme, signature, issuer, time).
- **State transition:** Visitor -> Signed in -> Visitor (login, logout, `401`).
- **Pairwise:** combine browser x role x campus without testing every combination.
- **Error guessing and exploratory charters:** experience finds what tables miss.

---

[← Previous](15-test-design-template.md) · [Agenda](AGENDA.md) · [Next →](17-profile-page-dependencies.md) · 16/34
