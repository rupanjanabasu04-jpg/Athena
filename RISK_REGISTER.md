# Athena Risk Register

Member 1 maintains this register during integration. Risks are reviewed at the
Hour 6, 18, 27, and 33 checkpoints in `36_HOUR_EXECUTION_PLAN.md`.

| ID | Risk | Impact | Owner | Trigger / Early Signal | Mitigation | Contingency |
|---|---|---|---|---|---|---|
| R-01 | CP-SAT model misses a hard constraint or exceeds the solver budget. | P0: invalid or unavailable timetable. | M2 | Constraint test failure or generation exceeds 30 seconds. | Encode and test HC-1–HC-11 before soft objectives; retain the 60-second cap. | Cut optional soft constraints only; never relax hard constraints. |
| R-02 | Seed data does not reliably produce the Lab-2 disruption scenario. | P0: demo flow cannot prove localized recovery. | M6 | Lab-2 has fewer than two assigned classes or no feasible alternate. | Validate `SEED_DATA_PLAN.md` §3 before merging the seed script. | Use a separately pre-tested room disruption only if recorded in this log. |
| R-03 | Frontend/backend JSON shape drifts. | P0: live demo UI fails despite working modules. | M1, M4, M5 | Schema/type mismatch or failed API integration test. | Treat `API_CONTRACTS.md` as frozen; add contract tests when API and UI exist. | Revert to the documented field names; do not add UI-only translation on the wire. |
| R-04 | Conflict recovery changes unaffected assignments. | P0: violates Athena's primary differentiator and FR-29. | M3, M2 | Pre/post assignment diff contains an unrelated change. | Freeze unaffected assignments in the restricted solve and test byte-identical preservation. | Block apply and return a sanitized integration error until validation passes. |
| R-05 | Module merges collide in shared files. | P1: delays the critical path. | M1 | Concurrent changes to contracts, configuration, or app wiring. | Follow file ownership and small PRs; contract changes require Member 1 review. | File owner resolves; Member 1 breaks ties per `GIT_WORKFLOW.md`. |
| R-06 | Environment or CORS configuration works locally but fails when deployed. | P0: public demo unavailable. | M6, M4, M5 | Vercel cannot reach Render or Render cannot reach Postgres. | Keep credentials in environment variables and execute the deployment checklist early. | Use the Swagger fallback described in `DEMO_SCRIPT.md` while correcting configuration. |
| R-07 | A mock implementation is mistaken for production behavior. | P0: false demo readiness. | M1, all owners | Health/acceptance result does not identify a real dependency. | Keep mocks in tests only and use ADR-008 readiness states. | Mark the component unavailable and block final sign-off. |
