# Test-driven development (TDD)

Based on the feature requirements and the test design, **write the test cases first**, watch them
**fail**, then **build the feature** until they pass.

1. **Red:** write a test for the next piece of behaviour. It fails, because the code does not exist yet.
2. **Green:** write the least code that makes the test pass.
3. **Refactor:** clean up the code while the tests stay green.

```javascript
// Written first. It fails until the backend rejects a missing token.
test('TC-GREET-02 missing token returns 401 @api', async ({ request }) => {
  const res = await request.get('/backend/v0/hello');
  expect(res.status()).toBe(401);
});
```

- The Acceptance Criteria and the test design tell us what to test, so the tests come before the code.
- The failing test proves it can catch the bug. The passing test shows the feature is done.
- Related: [test cases are written before the code](1_4-test-cases-before-code.md).

---

[← Previous](5_1-synthetic-monitoring.md) · [Agenda](AGENDA.md) · [Section 5](5_0-appendix.md) · 5.2
