# Coding: unit tests belong to developers

Now we move from how to design tests to how to automate them, starting closest to the code.

Some rules can only be tested inside the code. Example: **expiry with clock skew**
([TC-JWT-02](../../test/FT-9/unit-tests/TC-JWT-02-TK-56-clock-skew.md), skew = 60 s).

| Token | Expected |
| --- | --- |
| Expired 59 s ago | accepted |
| Expired 61 s ago | rejected |
| Valid from 59 s in the future | accepted |
| Valid from 61 s in the future | rejected |

- The unit test uses its **own signing key** and a fake key server; Auth0 is never called.
- It runs in seconds: `make test` in `backend/`.
- A black-box test cannot do this: it cannot sign a token with Auth0's private key.

---

[← Previous](3_0-automation-testing.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_2-pyramid-and-traceability.md) · 3.1
