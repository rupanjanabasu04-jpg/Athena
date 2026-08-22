# TEAM_ROLES.md

## Member 1 — Team Lead / System Architect / Integration Lead

- **Responsibilities:** Overall architecture ownership, Git/GitHub strategy, cross-team integration, API contract stewardship, technical documentation, demo flow ownership, final integration, day-of coordination.
- **Owns files:** `PROJECT_MASTER_PLAN.md`, `SYSTEM_ARCHITECTURE.md`, `GIT_WORKFLOW.md`, `DEMO_SCRIPT.md`.
- **Primary hours:** Hour 0–2 (architecture lock), Hour 12–18 (integration), Hour 33–36 (demo lead).
- **Definition of Done:** Every other member's module integrates without a contract mismatch; demo runs clean twice.

## Member 2 — Scheduling & Constraint Optimization Engineer

- **Responsibilities:** OR-Tools CP-SAT model, decision variables, hard constraints, soft constraints/objective function, optimization score, schedule generation.
- **Owns files/code:** `backend/app/optimization/*.py`, `OPTIMIZATION_ENGINE.md`, `CONSTRAINTS.md`.
- **Inputs:** `DATABASE_DESIGN.md` schema, `SEED_DATA_PLAN.md` data.
- **Outputs:** `scheduler.py`-callable model producing zero-hard-violation schedules.
- **Definition of Done:** `TESTING_PLAN.md` #1–9 pass; `POST /schedule/generate` returns within the performance budget in `NON_FUNCTIONAL_REQUIREMENTS.md`.

## Member 3 — Dynamic Conflict Resolution Engineer

- **Responsibilities:** Conflict detection, impact analysis, affected-resource/class detection, alternative generation, localized re-optimization, alternative ranking, recommendation logic.
- **Owns files/code:** `backend/app/services/conflict_resolver.py`, `impact_analyzer.py`, `alternative_ranker.py`, `DYNAMIC_CONFLICT_RESOLUTION.md`, `IMPACT_ANALYSIS.md`, `RECOMMENDATION_ENGINE.md`.
- **Inputs:** working `scheduler.py` and `optimization/constraints.py` from Member 2.
- **Outputs:** ranked, explained `Recommendation` objects.
- **Definition of Done:** `TESTING_PLAN.md` #10–14 pass; FR-29 (unaffected assignments preserved) holds on the seeded scenario.

## Member 4 — Backend Engineer

- **Responsibilities:** FastAPI app, REST endpoints, Pydantic schemas, service-layer wiring, database integration, API-level validation, backend integration of Members 2/3's work.
- **Owns files/code:** `backend/app/routes/*.py`, `schemas/*.py`, `services/scheduler.py`, `services/validator.py`, `main.py`.
- **Inputs:** `API_CONTRACTS.md`, `DATABASE_DESIGN.md`, Members 2/3's service functions.
- **Outputs:** Full API surface matching `API_SPECIFICATION.md`.
- **Definition of Done:** every endpoint in `API_SPECIFICATION.md` implemented and passing `TESTING_PLAN.md` #16.

## Member 5 — Frontend Engineer

- **Responsibilities:** React application, Dashboard, Timetable, Resources, Conflicts, Analytics, Resolution UI/UX.
- **Owns files/code:** `frontend/src/*`, `FRONTEND_PLAN.md`, `UI_UX_GUIDELINES.md`.
- **Inputs:** `API_CONTRACTS.md` mocks (Hour 2–12), then live API (Hour 12+).
- **Outputs:** All six views, responsive, with loading/empty/error states.
- **Definition of Done:** `DEMO_SCRIPT.md` fully clickable end-to-end; `TESTING_PLAN.md` #18 passes.

## Member 6 — Database / QA / DevOps Engineer

- **Responsibilities:** PostgreSQL provisioning, SQLAlchemy models, database schema, seed data, testing coordination, deployment, environment configuration, backend/frontend deployment support.
- **Owns files/code:** `backend/app/models/*.py`, `database/*.py`, `DATABASE_DESIGN.md` field-level detail, `SEED_DATA_PLAN.md`, `TESTING_PLAN.md` execution, `DEPLOYMENT_PLAN.md`, `ENVIRONMENT_SETUP.md`.
- **Inputs:** `DATABASE_DESIGN.md` entity list (from architecture lock).
- **Outputs:** Live DB, passing test suite, deployed environment.
- **Definition of Done:** `DEPLOYMENT_PLAN.md` checklist fully green; smoke test passes against production URLs.

## Cross-Cutting Note

Every member is responsible for testing their own module first (per `TESTING_PLAN.md`'s ownership-by-file convention) before handing it to Member 6 for the full-suite run at Hour 27–30.
