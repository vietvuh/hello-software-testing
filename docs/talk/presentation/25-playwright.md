# Automation. Two tools, two questions

For the upper levels, we use two tools. Each answers a different question.

| | Playwright | k6 |
| --- | --- | --- |
| Question | "Does it work?" | "Does it still work under load?" |
| Testing | Functional and E2E (API and UI) | Performance and load |
| Language | TypeScript | JavaScript |

## TC-GREET-02 as code

```typescript
// TC-GREET-02: docs/test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md
test('TC-GREET-02 a request without a token is rejected @api', async ({ greetingClient }) => {
  await expectTokenRequired(await greetingClient.get());
});
```

- The test title carries the **test case ID**, so the chain stays visible.
- The client and the assertion are shared code, written once.

---

[← Previous](24-pyramid-and-traceability.md) · [Agenda](AGENDA.md) · [Next →](26-playwright-e2e.md) · 25/32
