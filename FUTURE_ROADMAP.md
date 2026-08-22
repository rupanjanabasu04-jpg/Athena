# FUTURE_ROADMAP.md

Everything here is deliberately **not** part of the 36-hour MVP (see `PROJECT_SCOPE.md`, `MVP_SCOPE.md`). Listed so ideas raised during the hackathon have somewhere to go instead of leaking into scope.

| Feature | Why It's Deferred |
|---|---|
| Multi-campus scheduling | Adds a whole additional dimension (campus/location) to the constraint model; not needed to prove the core USP. |
| Calendar integrations (Google Calendar, Outlook) | External API integration and auth complexity, orthogonal to the optimization/disruption story. |
| Authentication / RBAC | No real users or sensitive data in the demo; adds significant surface area for no demo payoff (see `SECURITY.md`). |
| Historical optimization / learning from past terms | Requires a data history the hackathon dataset doesn't have and a modeling approach (e.g., preference learning) beyond CP-SAT alone. |
| Advanced demand forecasting | A different problem (predicting future enrollment/room needs) from scheduling a known set of courses. |
| Mobile app | Desktop-first dashboard is sufficient for judging; native/responsive mobile is extra surface area. |
| Notifications (email/SMS/push to affected people) | Requires user identity and delivery infrastructure not in scope. |
| What-if simulation sandbox (arbitrary hypothetical disruptions, not just the scripted one) | Valuable but requires more robust infeasibility diagnostics and UI than 36 hours allows — the MVP proves the concept with one well-tested scenario instead. |
| Multi-objective solver auto-tuning | Would let the objective weights in `RECOMMENDATION_ENGINE.md`/`OPTIMIZATION_ENGINE.md` be learned/tuned rather than manually configured defaults. |
| Automated data import from external SIS/ERP systems | Real institutions have existing systems of record; this MVP intentionally uses seed data instead of building an import pipeline. |
| Formal minimal-infeasible-subset diagnostics | Would replace the heuristic `reasons` in `NO_FEASIBLE_SOLUTION` responses with a solver-computed minimal conflict set (CP-SAT supports this in principle). |
| Faculty-as-a-free-variable | Currently `Course.faculty_id` is fixed in seed data; a future version could let the solver choose among qualified faculty. |

## Guiding Principle

Nothing in this list should ever silently reappear in `MVP_SCOPE.md` mid-hackathon. If a team member believes one of these is actually necessary for the demo to land, that's a `DECISION_LOG.md`-worthy conversation with Member 1, not a unilateral scope change.
