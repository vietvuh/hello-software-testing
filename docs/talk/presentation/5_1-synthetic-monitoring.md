# Synthetic monitoring

How do we know the system is healthy **right now**, before a customer tells us it is not?

Scripted "virtual users" or probes run **on a schedule from set locations**. They send requests to
your system, such as an API call, a page load or a full login flow. They check that it responds
correctly and quickly. No real user is involved, so you get **alerts about outages or slowness
before customers notice**.

<img src="../assets/synthetic-monitoring.svg" alt="Probes in several locations send requests to the system on a schedule, check the responses for status and speed, and raise an alert when a check fails" width="960">

- **Tools:** Grafana Cloud Synthetic Monitoring (built on k6) and New Relic Synthetics.
- **Check types:** ping, HTTP or API, scripted browser (a login flow).
- **Compare:**
  - Real user monitoring measures actual sessions; synthetic monitoring generates its own traffic.
  - Load testing (k6) pushes a test environment to its limits on demand; synthetic monitoring sends
    light traffic all the time to confirm the system is up.
- Our Playwright tests could run on a schedule against a live environment as synthetic checks.

---

[← Previous](5_0-appendix.md) · [Agenda](AGENDA.md) · [Section 5](5_0-appendix.md) · [Next →](5_2-test-driven-development.md) · 5.1
