# PROJECT_MASTER_PLAN.md

**Status:** Source of truth for the overall project. Where other documents disagree with this file, this file wins, except for the four delegated source-of-truth documents listed in "Source of Truth Map" below.

## 1. Vision

Give an institution a scheduling system that behaves like an operations control tower: it produces an optimized, conflict-free timetable, and when the real world intrudes (a lab goes down, a faculty member is unavailable), it tells you exactly what broke, what the fix options are, and which one to pick — instead of forcing a full manual re-plan.

## 2. Problem

- Timetabling is NP-hard; manual scheduling doesn't scale and can't guarantee zero hard-constraint violations.
- Disruptions are common (room outages, faculty absence, equipment failure) and today require manual, timetable-wide rework.
- Existing tools either don't optimize (spreadsheets) or don't handle live disruption gracefully (full regeneration destroys unrelated, already-good assignments).

## 3. Goals (MVP)

- G1: Generate a hard-constraint-satisfying, soft-constraint-optimized timetable from institutional data.
- G2: Detect a simulated disruption and compute its precise blast radius (impact analysis).
- G3: Generate and rank feasible alternatives via localized re-optimization (not full regeneration).
- G4: Recommend the least-disruptive alternative with a human-readable explanation.
- G5: Apply the recommendation and show a before/after comparison that proves unaffected classes were preserved.
- G6: Present all of the above through a professional, judge-friendly operations dashboard.

## 4. Non-Goals (for this hackathon)

See `PROJECT_SCOPE.md` and `FUTURE_ROADMAP.md` for the authoritative list. Summary: no authentication/RBAC, no multi-campus support, no calendar integrations, no mobile app, no historical trend learning, no what-if simulation sandbox beyond the single scripted disruption demo.

## 5. Architecture (Summary)

See `SYSTEM_ARCHITECTURE.md` for full diagrams. In brief:

```
React UI → REST → FastAPI → Scheduling Engine (OR-Tools CP-SAT) + Conflict Engine → PostgreSQL
                                        ↓
                              Recommendation Engine → Updated Schedule
```

Eleven architectural concerns are kept separate (see `SYSTEM_ARCHITECTURE.md` §2): Scheduling Engine, Constraint Model, Conflict Detection, Impact Analysis, Dynamic Re-optimization, Alternative Ranking, Recommendation Engine, Validation, API Layer, Persistence Layer, Frontend Presentation.

## 6. Features

MVP feature list is owned by `MVP_SCOPE.md`. Functional requirement detail is owned by `FUNCTIONAL_REQUIREMENTS.md` (FR-01 through FR-32).

## 7. Data Model

Owned by `DATABASE_DESIGN.md`. Core entities: Course, Faculty, StudentGroup, Room, Equipment, TimeSlot, CourseRequirement, FacultyAvailability, RoomAvailability, Schedule (+ Assignment), Conflict, Disruption, Recommendation.

## 8. Optimization Model

Owned by `OPTIMIZATION_ENGINE.md` and `CONSTRAINTS.md`. Binary decision variable `X[c,r,f,t]`, CP-SAT solver, hard constraints as solver constraints, soft constraints as weighted penalty terms in the objective.

## 9. Dynamic Resolution

Owned by `DYNAMIC_CONFLICT_RESOLUTION.md`, `IMPACT_ANALYSIS.md`, `RECOMMENDATION_ENGINE.md`. Pipeline: Disruption → Detection → Impact Analysis → Freeze Unaffected → Generate Alternatives → Localized Re-optimization → Rank → Recommend → Human Approval → Apply → Updated Schedule.

## 10. Frontend

Owned by `FRONTEND_PLAN.md` and `UI_UX_GUIDELINES.md`. Six views: Dashboard, Timetable, Resources, Conflicts, Analytics, Recommendation/Resolution.

## 11. Backend

Owned by `BACKEND_PLAN.md`. FastAPI app with routers for schedule, resources, conflicts, analytics, health; service layer wrapping the optimization and conflict-resolution engines; SQLAlchemy models over PostgreSQL.

## 12. Database

Owned by `DATABASE_DESIGN.md`.

## 13. APIs

Owned by `API_SPECIFICATION.md` (full contract detail) and `API_CONTRACTS.md` (shared JSON shapes for parallel frontend/backend work).

## 14. Testing

Owned by `TESTING_PLAN.md`. Eighteen minimum test categories from collision detection through frontend critical interactions.

## 15. Deployment

Owned by `DEPLOYMENT_PLAN.md`. Frontend → Vercel, Backend → Render, DB → hosted PostgreSQL.

## 16. Team

Owned by `TEAM_ROLES.md` and `TASK_BREAKDOWN.md`. Six members, parallelized via `API_CONTRACTS.md` mocks.

## 17. 36-Hour Schedule

Owned by `36_HOUR_EXECUTION_PLAN.md`.

## 18. Milestones

| Milestone | Hour | Exit Criteria |
|---|---|---|
| M1 — Architecture Lock | 2 | All docs in this repo agreed, API contracts frozen |
| M2 — Foundations Ready | 6 | Empty FastAPI + React apps running, DB schema migrated, CP-SAT skeleton solves a toy problem |
| M3 — Core Scheduler | 12 | Real seed data schedules with zero hard-constraint violations |
| M4 — End-to-End Pipeline | 18 | React → FastAPI → Scheduler → DB → Timetable UI works live |
| M5 — Dynamic Resolution | 23 | Full disruption → impact → alternatives → recommendation → apply pipeline works |
| M6 — Polish | 27 | UI matches `UI_UX_GUIDELINES.md`, animations in place |
| M7 — Tested | 30 | P0 tests from `TESTING_PLAN.md` green |
| M8 — Deployed | 33 | Public URLs live, smoke test passed |
| M9 — Demo-Ready | 36 | `DEMO_SCRIPT.md` rehearsed twice without failure |

## 19. Risks

Owned by `RISK_REGISTER.md`. Top risk: CP-SAT model complexity underestimated — mitigated by locking the constraint set in `CONSTRAINTS.md` before Hour 2 and treating anything beyond MUST IMPLEMENT as cuttable.

## 20. Definition of Done

Owned by `DEFINITION_OF_DONE.md`.

## Source of Truth Map

| Topic | Owning Document |
|---|---|
| Overall project | `PROJECT_MASTER_PLAN.md` (this file) |
| Frontend/backend data exchange | `API_CONTRACTS.md` |
| Scheduling constraints | `CONSTRAINTS.md` |
| What must be built | `MVP_SCOPE.md` |
| Architectural decisions | `DECISION_LOG.md` |

## Document Index

Requirements: `PROJECT_SCOPE.md`, `PRODUCT_REQUIREMENTS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `NON_FUNCTIONAL_REQUIREMENTS.md`
Architecture & Stack: `SYSTEM_ARCHITECTURE.md`, `TECH_STACK.md`, `DATABASE_DESIGN.md`
API: `API_SPECIFICATION.md`, `API_CONTRACTS.md`
Optimization: `OPTIMIZATION_ENGINE.md`, `CONSTRAINTS.md`, `DYNAMIC_CONFLICT_RESOLUTION.md`, `IMPACT_ANALYSIS.md`, `RECOMMENDATION_ENGINE.md`
Implementation Plans: `FRONTEND_PLAN.md`, `BACKEND_PLAN.md`, `UI_UX_GUIDELINES.md`
Quality & Ops: `TESTING_PLAN.md`, `DEPLOYMENT_PLAN.md`, `SECURITY.md`, `OBSERVABILITY.md`
Demo: `SEED_DATA_PLAN.md`, `DEMO_SCRIPT.md`, `JUDGE_QA.md`
Execution: `36_HOUR_EXECUTION_PLAN.md`, `TEAM_ROLES.md`, `TASK_BREAKDOWN.md`, `DEPENDENCY_GRAPH.md`, `GIT_WORKFLOW.md`, `ENVIRONMENT_SETUP.md`, `DEFINITION_OF_DONE.md`
Scope & Governance: `MVP_SCOPE.md`, `FUTURE_ROADMAP.md`, `RISK_REGISTER.md`, `DECISION_LOG.md`
