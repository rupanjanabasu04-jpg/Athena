# DEPENDENCY_GRAPH.md

## 1. High-Level Dependency Chain

```mermaid
flowchart TD
    DB[Database Schema & Seed Data] --> OPT[Optimization Engine]
    DB --> CONF[Conflict Engine]
    OPT --> CONF
    OPT --> BACK[Backend API]
    CONF --> BACK
    DB --> BACK
    BACK --> FRONT[Frontend]
    FRONT --> INTEG[Integration]
    BACK --> INTEG
    INTEG --> DEMO[Demo]
```

## 2. Team Dependency Graph (by Member)

```mermaid
flowchart TD
    M6["Member 6 — DB / Seed"] --> M2["Member 2 — Scheduler"]
    M6 --> M4["Member 4 — Backend API"]
    M2 --> M3["Member 3 — Conflict Engine"]
    M2 --> M4
    M3 --> M4
    M4 --> M5["Member 5 — Frontend (live data)"]
    subgraph Parallel["Parallel from Hour 2 (against API_CONTRACTS.md mocks)"]
        M5m["Member 5 — Frontend skeleton + mocks"]
    end
    M1["Member 1 — Architecture / Integration"] -.governs.-> M2
    M1 -.governs.-> M3
    M1 -.governs.-> M4
    M1 -.governs.-> M5
    M1 -.governs.-> M6
    M5m --> M5
```

## 3. Parallel Work Streams (Hour 2–12)

Because `API_CONTRACTS.md` and `DATABASE_DESIGN.md` are frozen at Hour 2, four streams run **simultaneously without blocking each other**:

| Stream | Member | Depends On | Blocks |
|---|---|---|---|
| Optimization core | M2 | Contracts frozen | Conflict engine (T-019), Backend generate endpoint (T-012) |
| Backend skeleton | M4 | Contracts frozen | Nothing until M2/M6 outputs are ready to wire in |
| Frontend skeleton | M5 | Contracts frozen (mocks) | Nothing — fully decoupled until Hour 12 |
| DB + seed | M6 | Schema frozen | Optimization core (needs real shape), Backend `GET` endpoints |

This is why `API_CONTRACTS.md` and `DATABASE_DESIGN.md` being locked at Hour 2 is on the critical path itself — see `36_HOUR_EXECUTION_PLAN.md` M1.

## 4. Serialized Segment (Hour 12–23)

Once mocks are replaced with live data (T-022), the remaining work is more serialized: Backend generate → Impact analyzer → Conflict resolver → Ranker → Apply endpoint → Frontend Resolution view. This segment is the highest-risk part of the timeline (see `RISK_REGISTER.md`) because it can't be as heavily parallelized.

## 5. Critical Path Summary

`DB schema/seed (T-003–005)` → `CP-SAT core (T-006, T-008, T-009)` → `Impact analyzer (T-017)` → `Localized re-opt (T-019)` → `Ranker (T-020)` → `Conflict endpoints (T-021)` → `Frontend live-data swap (T-022)` → `Resolution view (T-023)` → `Deploy (T-031/032)` → `Smoke test (T-033)` → `Demo rehearsal (T-034)`.

Any slip in this chain directly delays the demo-ready milestone (M9). Non-critical-path work (analytics polish, animations, P2 tasks) should absorb schedule slack, not the other way around.
