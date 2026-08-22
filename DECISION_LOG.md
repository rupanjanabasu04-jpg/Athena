# Athena Decision Log

This log records architectural and scope decisions that affect more than one
module. It is the source of truth for decisions referenced by
`PROJECT_MASTER_PLAN.md`. A new entry is required before changing a frozen
contract, an MVP boundary, or a cross-module integration behavior.

## Decision Policy

- IDs are permanent and ordered by acceptance.
- Status is `ACCEPTED`, `SUPERSEDED`, or `PROPOSED`.
- A decision changes implementation only after the affected owner(s) have
  acknowledged it.
- `API_CONTRACTS.md`, `CONSTRAINTS.md`, and `MVP_SCOPE.md` retain their stated
  authority; this log records why a change was made, not a competing contract.

## ADR-001 — Documentation hierarchy is enforced

**Status:** ACCEPTED  
**Context:** Parallel implementation requires a single answer when planning
documents disagree.  
**Decision:** `PROJECT_MASTER_PLAN.md` is the overall source of truth. Its
delegated sources remain authoritative for their topics: `API_CONTRACTS.md`
for wire shapes, `CONSTRAINTS.md` for scheduling constraints, and
`MVP_SCOPE.md` for scope.  
**Consequences:** Code that conflicts with these documents is treated as a
contract mismatch until its owner and Member 1 resolve and document it.

## ADR-005 — Localized re-optimization preserves unaffected assignments

**Status:** ACCEPTED  
**Context:** Full schedule regeneration after a resource disruption creates
unnecessary churn and undermines the MVP's core value proposition.  
**Decision:** The conflict engine freezes every unaffected assignment as a
fixed optimization constraint and re-solves only the affected slice. Applying
a resolution must preserve unaffected assignment rows byte-for-byte.  
**Consequences:** `POST /conflicts/{id}/apply` must report preserved and moved
assignment counts, and the FR-29 integration test is a non-negotiable gate.

## ADR-006 — Scheduling and recommendations do not use an LLM

**Status:** ACCEPTED  
**Context:** The system must guarantee hard-constraint validity and honestly
report infeasibility.  
**Decision:** Google OR-Tools CP-SAT is the authoritative scheduling mechanism.
Recommendation reasons are produced from validated constraint and scoring
signals, not generated prose.  
**Consequences:** No LLM dependency or fallback may be added to the critical
scheduling or conflict-resolution path.

## ADR-007 — Frozen JSON contracts enable parallel frontend and backend work

**Status:** ACCEPTED  
**Context:** The frontend must progress before live API endpoints are ready.  
**Decision:** `API_CONTRACTS.md` examples are the frozen snake_case wire-format
contract and may be used as frontend mock fixtures. FastAPI Pydantic schemas
and frontend TypeScript types must match them exactly.  
**Consequences:** A proposed field or endpoint change requires first updating
the contract, recording an ADR or addendum here, and notifying Members 4 and 5.

## ADR-008 — Integration status is honest while modules are unavailable

**Status:** ACCEPTED  
**Context:** A health response or test double must not claim a subsystem is
working before its owner has implemented it.  
**Decision:** Health and integration checks report component state explicitly:
`ready`, `unavailable`, or `degraded`. Test mocks remain test-only and cannot
be used as production scheduler, conflict-engine, database, or frontend
implementations.  
**Consequences:** The final demo readiness gate requires real component checks,
not green mock-only tests.

## ADR-009 — Scheduler ownership is split at the service boundary

**Status:** ACCEPTED  
**Context:** `SYSTEM_ARCHITECTURE.md` assigns schedule generation to Member 2,
while `TEAM_ROLES.md` assigns `services/scheduler.py` to Member 4. Both are
needed and describe different layers.  
**Decision:** Member 2 owns the CP-SAT model, constraints, objectives, solver,
and the callable optimization result. Member 4 owns `services/scheduler.py` as
the API-facing orchestrator that loads data, invokes that callable, validates,
persists, and maps it to the documented response.  
**Consequences:** The service layer must not duplicate solver logic, and the
optimization package must not depend on FastAPI or HTTP types.

## ADR-010 — The frozen API field is `is_recommended`

**Status:** ACCEPTED  
**Context:** FR-26 informally says `recommended: true`, but the frozen
frontend/backend contract specifies `is_recommended`.  
**Decision:** The wire-format field is `is_recommended`, exactly as defined in
`API_CONTRACTS.md`.  
**Consequences:** Member 3 emits the semantic value, Member 4 exposes it in
Pydantic schemas, and Member 5 consumes it without a wire-format alias. FR-26
is interpreted as the behavior, not a competing JSON field name.
