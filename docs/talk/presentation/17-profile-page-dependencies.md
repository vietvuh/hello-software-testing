# Example: the Profile page does not stand alone

The Profile page shows the user's information from the token (JWT). It looks like one small
page, but it **depends on other work**:

```text
Auth0 set-up (FT-3)      which information is put in the token
        │
Login (FT-8, FT-13)      asks for: openid profile email
        │
Page guard (FT-10)       visitors are sent to Login
        ▼
Profile page (FT-11)     shows name, email, picture, user ID
```

| If this changes... | ...the Profile page can break |
| --- | --- |
| The app stops asking for `email` | No email shown |
| A user has no picture or name | Empty card, unless there is a fallback |
| Login or logout behaves differently | Wrong person's data, or data left on screen |

**The test design must look beyond its own feature.**

---

[← Previous](16-design-techniques.md) · [Agenda](AGENDA.md) · [Next →](18-profile-page-test-design.md) · 17/34
