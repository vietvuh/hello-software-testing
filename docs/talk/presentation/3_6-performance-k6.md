# Performance with k6

So far we checked that features work. Now we ask whether they still work when many users arrive.

**Scenario:** everyone opens the app at 8:00 AM. Does `/hello` still answer quickly?

> This script is an **illustration**: the k6 suite is not in the repository yet
> (requirement REQ-TST-05).

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 200 }, // ramp up
    { duration: '3m', target: 200 }, // hold
    { duration: '1m', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% under 500 ms
    http_req_failed: ['rate<0.01'],   // under 1% errors
  },
};

export default function () {
  const res = http.get('http://localhost:8000/backend/v0/hello');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
```

- Test types: smoke, load, stress, spike, soak.
- **p95** tells you more than the average; thresholds make it pass or fail.
- Never load-test production without approval.

---

[← Previous](3_5-test-code-patterns.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_7-demo-and-ci.md) · 3.6
