# TASK_BREAKDOWN.md

P0 = Critical (blocks the demo) · P1 = Important (should ship) · P2 = Nice-to-have (cut first). Cross-reference `36_HOUR_EXECUTION_PLAN.md` for the time-ordered view of the same work.

| Task ID | Description | Owner | Priority | Dependency | Expected Output | Definition of Done |
|---|---|---|---|---|---|---|
| T-001 | Ratify documentation set | All | P0 | none | Team sign-off | Everyone has read `PROJECT_MASTER_PLAN.md`, `CONSTRAINTS.md`, `API_CONTRACTS.md` |
| T-002 | Create GitHub repo + branch structure | M1 | P0 | T-001 | Repo live | `main`/`develop` + feature branches exist per `GIT_WORKFLOW.md` |
| T-003 | Provision hosted PostgreSQL | M6 | P0 | T-001 | Live DB + connection string | Reachable from local and (later) Render |
| T-004 | SQLAlchemy models for all entities | M6 | P0 | T-003, `DATABASE_DESIGN.md` | `models/*.py` | Tables migrate cleanly, FKs enforced |
| T-005 | `database/seed.py` per `SEED_DATA_PLAN.md` | M6 | P0 | T-004 | Idempotent seed script | Re-running does not duplicate rows; Lab-2 scenario present |
| T-006 | CP-SAT decision variables + hard constraints | M2 | P0 | T-004 (schema), `CONSTRAINTS.md` | `optimization/model.py`, `constraints.py` | HC-1..HC-11 encoded (P0/P1 constraints at minimum) |
| T-007 | CP-SAT soft-constraint objective terms | M2 | P1 | T-006 | `optimization/objectives.py` | SC-1, SC-4, SC-5, SC-7, SC-10 implemented (MUST list per `CONSTRAINTS.md`) |
| T-008 | Solver invocation + timeout + status mapping | M2 | P0 | T-006 | `optimization/solver.py` | `OPTIMAL/FEASIBLE/INFEASIBLE/UNKNOWN` all handled |
| T-009 | `services/scheduler.py` orchestration | M2/M4 | P0 | T-008, T-005 | Callable end-to-end generator | Produces zero-hard-violation schedule from seed data |
| T-010 | FastAPI app skeleton + CORS + error handlers | M4 | P0 | T-001 | `main.py` running | `/health` returns 200; `/docs` loads |
| T-011 | `GET` endpoints for core entities | M4 | P0 | T-004 | `routes/resources.py` | All six list endpoints return seeded data |
| T-012 | `POST /schedule/generate`, `GET /schedule` | M4 | P0 | T-009 | `routes/schedule.py` | Matches `API_SPECIFICATION.md` request/response exactly |
| T-013 | `services/validator.py` | M4 | P0 | T-006 | Post-solve hard-constraint checker | Used by both generate and resolve paths; zero false negatives on test fixtures |
| T-014 | React/Vite/Tailwind/shadcn skeleton + routing | M5 | P0 | T-001 | 6 routed pages, empty states | Navigable via `Sidebar` |
| T-015 | `services/api.ts` + TanStack Query hooks against mocks | M5 | P0 | `API_CONTRACTS.md` | `hooks/*.ts` | Pages render mock data from `API_CONTRACTS.md` examples |
| T-016 | `TimetableGrid` + `ScheduleCard` | M5 | P0 | T-015 | Timetable page | Renders assignment list with course/faculty/room/group |
| T-017 | `impact_analyzer.py` | M3 | P0 | T-009 | Impact computation | Matches `IMPACT_ANALYSIS.md` example on seed data |
| T-018 | `POST /conflicts/detect`, `/analyze` | M3/M4 | P0 | T-017 | `routes/conflicts.py` (partial) | Matches `API_SPECIFICATION.md` |
| T-019 | Localized re-optimization (freeze + restricted solve) | M3 | P0 | T-006, T-017 | `conflict_resolver.py` core | FR-29 holds on seeded scenario |
| T-020 | `alternative_ranker.py` scoring + reasons | M3 | P0 | T-019 | Ranked, explained `Recommendation`s | Matches `RECOMMENDATION_ENGINE.md` scoring model |
| T-021 | `POST /conflicts/resolve`, `/{id}/apply` | M3/M4 | P0 | T-020 | `routes/conflicts.py` (complete) | Full pipeline callable via API |
| T-022 | Swap frontend mocks for live API calls | M5 | P0 | T-012, T-018, T-021 | Real data end-to-end | No mock data remains reachable in the demo build |
| T-023 | `Resolution` view (Impact/Alternative/Recommendation/Before-After) | M5 | P0 | T-022 | Full disruption UI | Matches `FRONTEND_PLAN.md` component list |
| T-024 | `GET /analytics`, `GET /resources` aggregation | M4 | P1 | T-012, T-021 | `routes/analytics.py` | Matches `API_CONTRACTS.md` `Analytics` shape |
| T-025 | Analytics page (Recharts) | M5 | P1 | T-024 | Charts rendering real metrics | Utilization + quality + before/after visible |
| T-026 | Animations (Framer Motion) per `UI_UX_GUIDELINES.md` | M5 | P1 | T-023 | Meaningful transitions only | No animation on static content |
| T-027 | pytest constraint matrix (#1–8) | M2/M6 | P0 | T-006 | `tests/test_constraints.py` | All 8 categories pass |
| T-028 | pytest integration (#9, #12, #14, #15) | M2/M3/M6 | P0 | T-009, T-021 | `tests/test_scheduler.py`, `test_conflict_resolver.py` | Pass against seed data |
| T-029 | API tests (#16) | M4/M6 | P1 | T-012, T-021 | `tests/test_api_*.py` | Error paths return correct status codes |
| T-030 | Frontend critical-interaction tests (#18) | M5/M6 | P1 | T-023 | Component tests | Generate/Apply/ErrorState covered |
| T-031 | Deploy backend to Render | M6 | P0 | T-021 | Live backend URL | `/health` returns 200 publicly |
| T-032 | Deploy frontend to Vercel | M6 | P0 | T-023 | Live frontend URL | Loads against live backend |
| T-033 | Full smoke test against deployed URLs | M6 (+ all) | P0 | T-031, T-032 | Passing checklist | `DEPLOYMENT_PLAN.md` §8 all green |
| T-034 | Demo rehearsal x2 | All | P0 | T-033 | Timed run-throughs | `DEMO_SCRIPT.md` completes clean twice |
| T-035 | Faculty preferred-slot soft constraint (SC-8) | M2 | P2 | T-007 | Optional objective term | Only if ahead of schedule |
| T-036 | CSV export of timetable | M4/M5 | P2 | T-016 | Export button | Only if ahead of schedule |
| T-037 | Second disruption type (faculty-unavailable) demo path | M3/M5 | P2 | T-023 | Backup demo scenario | Only if ahead of schedule |

## Priority Discipline

If Hour 27 arrives and any P0 task is incomplete, it takes priority over **every** P1/P2 task, including ones already in progress. See `RISK_REGISTER.md` and `MVP_SCOPE.md` for what gets cut first.
