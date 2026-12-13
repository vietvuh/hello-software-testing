# Unit tests: fast feedback for the developer

We start closest to the code. A unit test checks one function, class or component, so when the
code changes, the developer sees the impact on the application **in seconds**, before anyone else.

**Backend (Go):** token expiry with a 60 s clock skew
([TC-JWT-02](../../test/FT-9/unit-tests/TC-JWT-02-TK-56-clock-skew.md))

```go
{"expired just inside the skew", map[string]any{"exp": at(-clockSkew + time.Second)}, true},
{"expired just past the skew",   map[string]any{"exp": at(-clockSkew - time.Second)}, false},
{"nbf just inside the skew",     map[string]any{"nbf": at(clockSkew - time.Second)}, true},
{"nbf just past the skew",       map[string]any{"nbf": at(clockSkew + time.Second)}, false},
```

**Frontend (TypeScript, Vitest):** never load an unsafe profile picture

```typescript
it.each([
  'http://example.com/a.png',
  'javascript:alert(1)',
  'a.png',
])('does not use %s as the picture', (picture) => {
  expect(toProfile(user({ picture })).pictureUrl).toBeUndefined();
});
```

- One table, many cases: **boundary** values in Go, **negative** values in TypeScript.
- Run with `make test` in `backend/`, `npm test` in `frontend/`.

> Speaker note: NORMAL, about 1 min. Explain the main point.

---

[← Previous](3_2-three-levels.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_4-test-doubles.md) · 3.3
