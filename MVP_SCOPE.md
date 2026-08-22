# MVP_SCOPE.md

**Source of truth for what must be built** (see `PROJECT_MASTER_PLAN.md` Source of Truth Map). When time runs short, cut from the bottom of this list upward — never cut a MUST-HAVE item to protect a SHOULD/COULD item.

## MUST HAVE (the demo does not work without these)

1. Full timetable generation via CP-SAT with zero hard-constraint violations.
2. `quality_score` computed and displayed.
3. Timetable UI (day/time grid) showing real assignments.
4. Disruption trigger for the seeded Lab-2 scenario.
5. Impact analysis (affected classes/faculty/student groups) for that scenario.
6. Alternative generation via localized re-optimization (not full regeneration).
7. Ranked, explained recommendation.
8. Apply action with before/after comparison proving unaffected assignments were preserved.
9. `NO_FEASIBLE_SOLUTION` handled honestly if it ever occurs.
10. Deployed, publicly reachable frontend and backend.

## SHOULD HAVE (materially strengthens the demo, cut second)

11. Resources view with utilization.
12. Analytics view with charts.
13. Conflicts list view (severity, affected counts) as a hub before drilling into Resolution.
14. Soft constraints SC-1 (faculty idle), SC-4 (room utilization), SC-5 (workload balance).
15. Loading/empty/error states across all views.
16. Animations that communicate state change (solver progress, before/after).

## COULD HAVE (only if genuinely ahead of schedule)

17. Faculty preferred-slot soft constraint (SC-8).
18. Room preference soft constraint (SC-9).
19. CSV export of the timetable.
20. A second, independently working disruption type (e.g., faculty-unavailable) as a demo backup.
21. Frontend dark mode.

## WON'T HAVE (explicitly out — see `PROJECT_SCOPE.md`/`FUTURE_ROADMAP.md`)

- Authentication/RBAC.
- Multi-campus scheduling.
- Calendar integrations.
- Notifications.
- Historical optimization/learning.
- General what-if simulation sandbox.
- Mobile app.

## Cutting Protocol

If the team is behind schedule at Hour 23 (`36_HOUR_EXECUTION_PLAN.md` M5 checkpoint), the Team Lead reviews this list live with the team and formally cuts items starting from #21 upward. Every cut is logged in `DECISION_LOG.md` with a one-line rationale, not silently dropped.
