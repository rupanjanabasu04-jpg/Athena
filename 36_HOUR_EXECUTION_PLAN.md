# 36_HOUR_EXECUTION_PLAN.md

Milestones M1–M9 are defined in `PROJECT_MASTER_PLAN.md` §18; this document is the hour-by-hour detail beneath them. Full task-level detail (with IDs) is in `TASK_BREAKDOWN.md`; this file is the schedule view, that file is the task view.

## Hour 0–2: Architecture Lock

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 0:00–1:00 | All | Review and ratify this documentation set | none | Agreed `PROJECT_MASTER_PLAN.md`, `CONSTRAINTS.md`, `API_CONTRACTS.md` | — |
| 1:00–1:30 | M1 | Create GitHub repo, branch structure (`GIT_WORKFLOW.md`) | repo agreed | Repo live | — |
| 1:00–2:00 | M6 | Finalize `DATABASE_DESIGN.md` field-level detail, provision hosted Postgres | schema agreed | Live DB instance + connection string | — |
| 1:00–2:00 | M2 | Finalize `X[c,r,f,t]` variable scope and hard-constraint list | `CONSTRAINTS.md` | Confirmed model shape | **M1 — Architecture Lock** |

## Hour 2–6: Foundation

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 2:00–4:00 | M2 | CP-SAT skeleton solving a toy 3-course problem | model shape confirmed | `optimization/model.py`, `constraints.py` stubs | — |
| 2:00–4:00 | M4 | FastAPI skeleton, router stubs matching `API_SPECIFICATION.md` | contracts frozen | Running FastAPI app, `/docs` live | — |
| 2:00–4:00 | M5 | React/Vite skeleton, routing, layout shell against mock JSON (`API_CONTRACTS.md`) | contracts frozen | Running React app with 6 empty pages | — |
| 2:00–6:00 | M6 | SQLAlchemy models, `database/seed.py` per `SEED_DATA_PLAN.md` | DB provisioned, schema frozen | Seed script runs, DB populated | **M2 — Foundations Ready** |
| 4:00–6:00 | M3 | Skeleton for `impact_analyzer.py`, `conflict_resolver.py` against fixture data | model shape confirmed | Function signatures + unit test stubs | — |

## Hour 6–12: Core Scheduler

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 6:00–10:00 | M2 | Full hard-constraint encoding + objective terms | seed data available | `scheduler.py` produces a real schedule from real seed data | — |
| 6:00–9:00 | M4 | `GET /courses,/faculty,/rooms,/equipment,/student-groups,/time-slots` wired to DB | DB + models ready | Real data flowing through the API | — |
| 6:00–10:00 | M5 | `TimetableGrid`, `DashboardCard`, `ResourceCard` built against mock JSON | contracts frozen | Timetable UI renders mock data | — |
| 9:00–12:00 | M4 | `POST /schedule/generate`, `GET /schedule` wired to `scheduler.py` | scheduler produces real output | Live end-to-end generate call | **M3 — Core Scheduler** |
| 10:00–12:00 | M6 | Test fixtures for constraint matrix (`TESTING_PLAN.md` #1–8) | scheduler stable enough to test against | pytest suite green for hard constraints | — |

## Hour 12–18: First Complete End-to-End Pipeline

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 12:00–15:00 | M5 | Swap mock JSON for real `useSchedule` hook against live API | `/schedule/generate` live | Timetable UI shows real solved schedule | — |
| 12:00–16:00 | M3 | `impact_analyzer.py` real logic against real DB | real schedule data available | `POST /conflicts/analyze` returns real impact | — |
| 15:00–18:00 | M4 | `POST /conflicts/detect`, integrate with `impact_analyzer.py` | impact analyzer ready | Detection + analysis endpoints live | **M4 — End-to-End Pipeline** |
| 16:00–18:00 | M6 | Deploy skeleton (Render + Vercel projects created, env vars set) | apps runnable locally | Deployed-but-unfinished apps reachable by URL | — |

## Hour 18–23: Dynamic Conflict Resolution

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 18:00–21:00 | M3 | Localized re-optimization: freeze unaffected, restricted CP-SAT solve | scheduler + impact analyzer working | `conflict_resolver.py` returns real alternatives | — |
| 18:00–21:00 | M2 | Support M3 by exposing reusable constraint-building functions from `optimization/constraints.py` | — | Shared, DRY constraint code | — |
| 21:00–23:00 | M3 | `alternative_ranker.py` scoring + explanation | alternatives generated | Ranked, explained `Recommendation` objects | — |
| 21:00–23:00 | M4 | `POST /conflicts/resolve`, `POST /conflicts/{id}/apply` wired end-to-end | ranker ready | Full pipeline callable via API | **M5 — Dynamic Resolution** |

## Hour 23–27: Frontend Polish

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 23:00–27:00 | M5 | `Resolution` view, `ImpactPanel`, `AlternativeCard`, `BeforeAfterComparison`, animations (`UI_UX_GUIDELINES.md`) | conflict API live | Full disruption UI flow works | **M6 — Polish** |
| 23:00–25:00 | M4 | `GET /analytics`, `GET /resources` finalized | schedule/conflict data available | Analytics + Resources pages have real data | — |

## Hour 27–30: Testing

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 27:00–30:00 | M6 (+ all) | Run full `TESTING_PLAN.md` matrix, fix P0 failures | features complete | Green P0 test suite | **M7 — Tested** |

## Hour 30–33: Deployment

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 30:00–33:00 | M6 (+ M4/M5) | Final deploy, `DEPLOYMENT_PLAN.md` checklist, smoke test | tests green | Public URLs fully functional | **M8 — Deployed** |

## Hour 33–35: Demo Rehearsal

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 33:00–35:00 | All | Run `DEMO_SCRIPT.md` twice end-to-end against deployed URLs | deployed | Rehearsed, timed demo | **M9 — Demo-Ready** |

## Hour 35–36: Bug Fixes, Backup, Final Validation

| Time | Member | Task | Dependency | Output | Milestone |
|---|---|---|---|---|---|
| 35:00–35:40 | All | Fix any P0 issues found in rehearsal | rehearsal complete | Stable build | — |
| 35:40–36:00 | M6 | Re-run `database/seed.py` for a clean demo state, record fallback video | stable build | Demo-ready environment + backup recording | Submission |

## Critical Path

Seed data (Hour 6) → Core scheduler (Hour 12) → End-to-end pipeline (Hour 18) → Dynamic resolution (Hour 23) → Deployment (Hour 33) → Demo rehearsal (Hour 35). A slip anywhere on this path pushes the deadline directly — see `DEPENDENCY_GRAPH.md`.

## Blockers to Watch

- CP-SAT model taking longer than expected to encode all 11 hard constraints (mitigation: `CONSTRAINTS.md` priority column — P1 constraints (HC-7, HC-8, HC-10) can be temporarily stubbed as always-true if the team is behind at Hour 10, and re-added before Hour 18).
- Frontend/backend contract drift (mitigation: `API_CONTRACTS.md` is frozen at Hour 2; any change requires updating that file first).
- Deployment environment differences from local (mitigation: deploy early — Hour 16–18 skeleton deploy, not first attempted at Hour 30).

## Parallel Tasks

Hour 2–12 is intentionally parallelized: M2 (optimization), M4 (backend skeleton), M5 (frontend skeleton against mocks), and M6 (DB) all proceed independently against the frozen `API_CONTRACTS.md` and `DATABASE_DESIGN.md`. See `DEPENDENCY_GRAPH.md` for the full parallel-stream diagram and `TASK_BREAKDOWN.md` for atomic task ownership.

## Definition of Done for This Plan

This plan is "done" being followed when Hour 36 arrives with `DEMO_SCRIPT.md` rehearsed successfully at least once against the deployed environment — see `DEFINITION_OF_DONE.md` for the project-wide criteria this schedule is built to satisfy.
