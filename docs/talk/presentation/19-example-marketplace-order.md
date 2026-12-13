# Example: placing an order on a marketplace

**The need:** when a customer places an order, the goods must still be **in stock**, and they
must be **locked**, so the warehouse can pick them without an "out of stock" surprise.

```text
Customer ─> Order service ─> Inventory service: check and lock stock ─> Warehouse picks
```

The feature is "place an order", but the test design **must cover the inventory service too**.

| What could happen | Expected |
| --- | --- |
| Enough stock | Order accepted, stock locked |
| Ordered quantity is more than the stock | Order rejected, nothing locked |
| Two customers order the last item at the same time | Only one succeeds |
| Order cancelled or payment fails | Lock released |
| Inventory service does not answer | No order without a lock |

**Testing only the order service would pass, and the warehouse would still fail.**

---

[← Previous](18-profile-page-test-design.md) · [Agenda](AGENDA.md) · [Next →](20-test-cases-from-feature-and-design.md) · 19/34
