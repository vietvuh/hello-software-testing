# Test doubles: stubs and mocks

A unit rarely works alone: it calls a backend, a database, an identity provider. To test it on its
own, we replace those with stand-ins.

- **System under test (SUT):** the thing we are checking.
- **Test double:** any stand-in for something the SUT depends on (like a stunt double in a film).

| Double | What it does | The question it answers |
| --- | --- | --- |
| **Stub** | Gives prepared answers to the SUT | "How does the SUT react to this input?" |
| **Mock** | Checks that the SUT made the expected calls | "Did the SUT do the right thing to its dependency?" |

(There are also *dummy*, *spy* and *fake* objects.)

**Example** (simplified from `Greeting.test.tsx`): the SUT is the `Greeting` component.

```typescript
// STUB: the backend answers 401
answer(() => HttpResponse.json({ 'error-code': 'ERR_ILLEGAL_TOKEN' }, { status: 401 }));

// MOCK: stands in for Auth0's logout and records how it is called
const logout = vi.fn(() => Promise.resolve());

renderWithProviders(<Greeting />, { auth: { ...signedIn, logout } });

await waitFor(() => expect(logout).toHaveBeenCalledWith({ openUrl: false }));
```

Strictly, the xUnit Patterns book calls a double that is checked *afterwards* a **spy**; most
tools and teams call it a mock.

Reference: [Test Double, xUnit Patterns](http://xunitpatterns.com/Test%20Double.html)

> Speaker note: FAST, about 30 s. One sentence, then move on. If you are late, skip this one.

---

[← Previous](3_3-unit-tests.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_5-functional-testing.md) · 3.4
