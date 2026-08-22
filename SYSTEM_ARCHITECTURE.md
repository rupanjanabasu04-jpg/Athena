# SYSTEM_ARCHITECTURE.md

## 1. Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["React UI (Vite + TS)"]
        UI1[Dashboard]
        UI2[Timetable]
        UI3[Resources]
        UI4[Conflicts]
        UI5[Analytics]
        UI6[Recommendation / Resolution]
    end

    Client -->|REST / JSON, Axios + TanStack Query| API

    subgraph API["FastAPI API Layer"]
        R1[routes/schedule.py]
        R2[routes/resources.py]
        R3[routes/conflicts.py]
        R4[routes/analytics.py]
        R5[routes/health.py]
    end

    API --> SVC

    subgraph SVC["Service Layer"]
        S1[scheduler.py]
        S2[conflict_resolver.py]
        S3[impact_analyzer.py]
        S4[alternative_ranker.py]
        S5[validator.py]
    end

    subgraph OPT["Optimization Layer"]
        O1[model.py]
        O2[constraints.py]
        O3[objectives.py]
        O4[solver.py — OR-Tools CP-SAT]
    end

    subgraph DB["Persistence"]
        PG[(PostgreSQL)]
    end

    S1 --> OPT
    S2 --> S3
    S2 --> S4
    S2 --> OPT
    SVC --> DB
    S5 -.validates.-> S1
    S5 -.validates.-> S2
```

## 2. Component Responsibilities

| # | Component | Responsibility | Owner (see `TEAM_ROLES.md`) |
|---|---|---|---|
| 1 | Scheduling Engine (`services/scheduler.py`) | Orchestrates full timetable generation: load data → build model → solve → persist. | Member 2 |
| 2 | Constraint Model (`optimization/model.py`, `constraints.py`) | Defines decision variables and hard/soft constraint encoding. | Member 2 |
| 3 | Conflict Detection (`services/validator.py`, `services/conflict_resolver.py`) | Detects hard-constraint violations in any schedule state. | Member 3 |
| 4 | Impact Analysis (`services/impact_analyzer.py`) | Computes the affected-entity set for a disruption. | Member 3 |
| 5 | Dynamic Re-optimization (`services/conflict_resolver.py` + `optimization/solver.py`) | Re-solves only the affected slice with unaffected assignments frozen. | Member 3 |
| 6 | Alternative Ranking (`services/alternative_ranker.py`) | Scores and orders candidate alternatives. | Member 3 |
| 7 | Recommendation Engine (`services/alternative_ranker.py`) | Selects and explains the top alternative. | Member 3 |
| 8 | Validation (`services/validator.py`) | Final gate — no response leaves the API with a hard-constraint violation. | Member 3 / Member 4 |
| 9 | API Layer (`routes/*.py`) | REST surface, request/response schemas, error mapping. | Member 4 |
| 10 | Persistence Layer (`models/*.py`, `database/*.py`) | SQLAlchemy models, connection management, seeding. | Member 6 |
| 11 | Frontend Presentation (`frontend/src/*`) | All UI, state, and API integration. | Member 5 |

## 3. Data Flow — Normal Generation

```mermaid
sequenceDiagram
    participant U as User (Admin)
    participant FE as React UI
    participant API as FastAPI
    participant SCH as Scheduler Service
    participant OPT as CP-SAT Solver
    participant DB as PostgreSQL

    U->>FE: Click "Generate Optimal Schedule"
    FE->>API: POST /schedule/generate
    API->>SCH: generate_schedule()
    SCH->>DB: load courses, faculty, rooms, groups, slots
    SCH->>OPT: build model + solve
    OPT-->>SCH: solution (assignments, score) or INFEASIBLE
    SCH->>DB: persist Schedule + Assignments
    SCH-->>API: ScheduleResponse
    API-->>FE: 200 OK (schedule, quality_score, 0 conflicts)
    FE-->>U: Render timetable + score
```

## 4. Data Flow — Disruption Recovery

See `DYNAMIC_CONFLICT_RESOLUTION.md` §2 for the full sequence diagram; this document only shows where it sits in the architecture (the same API → Service → Optimization path, entered via `routes/conflicts.py` instead of `routes/schedule.py`).

## 5. Deployment Architecture

See `DEPLOYMENT_PLAN.md` §Architecture for the deployment-time diagram (Vercel / Render / hosted Postgres, environment variables, CORS).

## 6. Cross-Cutting Concerns

- **Validation** wraps both the generation path and the resolution path — it is a gate, not a one-off check (see FR-14, FR-29).
- **Logging** — every solver invocation logs duration and outcome; every conflict-resolution event is logged. Detail: `OBSERVABILITY.md`.
- **Error handling** — domain errors (`NO_FEASIBLE_SOLUTION`, `RESOURCE_UNAVAILABLE`, etc.) are raised in the service layer and mapped to HTTP status codes in the API layer. Detail: `API_SPECIFICATION.md` §Error Handling.
