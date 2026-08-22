# BACKEND_PLAN.md

Owner: Member 4 (Backend Engineer), integrating work from Member 2 (optimization) and Member 3 (conflict resolution). Module layout is normative — see `SYSTEM_ARCHITECTURE.md` for the module tree.

## 1. FastAPI Architecture

- `app/main.py` — app instantiation, CORS middleware (`CORS_ORIGINS` env var, see `ENVIRONMENT_SETUP.md`), router registration, global exception handlers for domain errors.
- Routers are thin — they parse/validate the request (via Pydantic schemas), call exactly one service function, and map the result/exception to an HTTP response. No business logic in `routes/*.py`.

## 2. Routes → Services Mapping

| Route file | Endpoints | Calls into |
|---|---|---|
| `routes/health.py` | `GET /health` | none (static response) |
| `routes/schedule.py` | `GET /schedule`, `POST /schedule/generate` | `services/scheduler.py` |
| `routes/resources.py` | `GET /courses`, `/faculty`, `/rooms`, `/equipment`, `/student-groups`, `/time-slots`, `/resources` | direct repository queries (thin enough not to need a dedicated service) |
| `routes/conflicts.py` | `POST /conflicts/detect`, `/analyze`, `/resolve`, `/{id}/apply` | `services/conflict_resolver.py`, `services/impact_analyzer.py` |
| `routes/analytics.py` | `GET /analytics` | aggregation query, reuses `services/validator.py` outputs where relevant |

## 3. Service Layer

| Service | Responsibility |
|---|---|
| `scheduler.py` | Orchestrates full generation: load data → `optimization/model.py` → `optimization/solver.py` → persist → return. |
| `conflict_resolver.py` | Orchestrates the disruption pipeline: freeze unaffected → build restricted model → solve → hand off to `alternative_ranker.py` → persist recommendations/apply. |
| `impact_analyzer.py` | Pure read-side impact computation (`IMPACT_ANALYSIS.md`). |
| `alternative_ranker.py` | Scoring and explanation generation (`RECOMMENDATION_ENGINE.md`). |
| `validator.py` | Final hard-constraint check on any schedule state before it's returned or persisted as `ACTIVE`. Used by both `scheduler.py` and `conflict_resolver.py` — this is the one gate nothing bypasses. |

## 4. Optimization Layer

`optimization/model.py` (variable construction), `constraints.py` (hard-constraint encoding), `objectives.py` (soft-constraint/penalty terms), `solver.py` (CP-SAT invocation, timeout handling, status mapping). Detailed contract: `OPTIMIZATION_ENGINE.md`.

## 5. Models & Schemas

- `models/*.py` — SQLAlchemy ORM classes, one per entity in `DATABASE_DESIGN.md`.
- `schemas/*.py` — Pydantic request/response models, one file per resource group, matching `API_CONTRACTS.md` shapes field-for-field. Schema drift from `API_CONTRACTS.md` is a bug, not a design choice — if a field needs to change, update `API_CONTRACTS.md` first and notify Member 5.

## 6. Database Integration

`database/connection.py` — SQLAlchemy engine/session setup from `DATABASE_URL`. `database/seed.py` — idempotent seed script implementing `SEED_DATA_PLAN.md` (safe to re-run; clears and reseeds rather than duplicating rows, since demo re-runs are expected).

## 7. Error Handling

Global exception handlers in `main.py` translate:

| Exception | HTTP Status | Domain Code |
|---|---|---|
| `NoFeasibleSolutionError` | 500 | `NO_FEASIBLE_SOLUTION` |
| `InvalidConstraintConfigurationError` | 500 | `INVALID_CONSTRAINT_CONFIGURATION` |
| `ResourceUnavailableError` | 409 | `RESOURCE_UNAVAILABLE` |
| `InvalidScheduleError` | 500 | `INVALID_SCHEDULE` |
| `OptimizationTimeoutError` | 500 | `OPTIMIZATION_TIMEOUT` |
| `NotFoundError` | 404 | — |
| Pydantic `ValidationError` | 422 | — |
| unhandled | 500 | generic, sanitized message (see `SECURITY.md`) |

All error responses use the envelope in `API_CONTRACTS.md`.

## 8. Logging

Structured logging (`logging` module, JSON formatter) at the service-layer boundary: solver invocation start/end + duration, conflict-detection events, apply events. Detail: `OBSERVABILITY.md`.

## 9. Dependencies Between Backend Contributors

Member 2 owns `optimization/*`; Member 3 owns `services/conflict_resolver.py`, `impact_analyzer.py`, `alternative_ranker.py`; Member 4 owns `routes/*`, `schemas/*`, `services/scheduler.py`, `services/validator.py`, wiring everything together. Member 6 owns `models/*`, `database/*`. Parallelization is possible because `API_CONTRACTS.md` and `DATABASE_DESIGN.md` are frozen at Hour 2 — see `TASK_BREAKDOWN.md` and `DEPENDENCY_GRAPH.md`.
