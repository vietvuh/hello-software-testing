# Our running example: a "hello" app

A small app, built the way an industry team would build a big one.

```text
Browser ──> React + Material UI (:5173) ──> Go + Echo API (:8000)
   │                                              │
   └────────── login (PKCE) ──> Auth0 <── verify token (JWKS)
```

| Page or API | Public? | What it does |
| --- | --- | --- |
| Landing page `/` | yes | Welcome message; "Hello &lt;name&gt;" after login |
| `GET /backend/v0/hello` | yes | `200 {"message": "Welcome to <NAME>"}` |
| `GET /backend/v0/greeting` | no | `200 {"message": "Hello <name>"}` or `401` |
| `GET /backend/v0/health` | yes | Health check |

The application is deliberately small. **The process around it is the point.**

Source: [product spec](../../../.kiro/steering/product.md)

---

[← Previous](01-intro-production-bug.md) · [Agenda](AGENDA.md) · [Next →](03-waterfall-vs-agile.md) · 2/19
