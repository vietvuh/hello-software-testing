# Your turn (5 minutes)

Now it is your turn to apply these ideas to a system you know: course enrolment.

**Story:** *As a student, I want to enrol in a course so that it appears in my timetable.*

```gherkin
Scenario: Enrol in a course with free seats
  Given I am logged in and "SEF101" has 1 seat left
  When I enrol in "SEF101"
  Then the course appears in my timetable and the seat count becomes 0

Scenario: Enrol in a full course
  Given "SEF101" has 0 seats left
  When I try to enrol
  Then I see "Course full" and I am not enrolled
```

**In the chat:** write **one boundary case** and **one negative case**.

> Speaker note: review 2 or 3 answers live. Ideas if quiet: two students take the last seat
> at once; timetable clash; expired session.

> Speaker note: EXERCISE, about 5 min. Run this in Part 2, right after slide 2.8.

---

[← Previous](4_0-wrap-up.md) · [Agenda](AGENDA.md) · [Section 4](4_0-wrap-up.md) · [Next →](4_2-takeaways.md) · 4.1
