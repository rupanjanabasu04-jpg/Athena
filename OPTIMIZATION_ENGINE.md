# OPTIMIZATION_ENGINE.md

This is the most important technical document in the repository — read it before touching `backend/app/optimization/`.

## 1. Why This Is an Optimization Problem

Assigning courses to rooms, faculty, and time slots while respecting availability, capacity, and exclusivity rules is a classic **constraint satisfaction / combinatorial optimization** problem. A brute-force or greedy approach cannot guarantee a hard-constraint-free result and cannot reason globally about trade-offs (e.g., "which room to leave empty so a lab session fits elsewhere"). A solver that reasons over the whole feasible space — and proves infeasibility when no solution exists — is required. See `JUDGE_QA.md` for the "why not a greedy algorithm / why not an LLM" framing.

## 2. Solver: Google OR-Tools CP-SAT

CP-SAT (Constraint Programming — Satisfiability) is a hybrid CP/SAT/MIP solver well suited to this problem because:

- Decision variables are naturally boolean (an assignment either happens or doesn't).
- Hard constraints map directly to CP-SAT linear/boolean constraints.
- Soft constraints map to penalty terms minimized in a linear objective.
- The solver returns one of: `OPTIMAL`, `FEASIBLE` (good enough within timeout), or `INFEASIBLE` (proven no solution exists) — which maps cleanly onto FR-30's no-solution requirement.

## 3. Decision Variables

```
X[c, r, f, t] ∈ {0, 1}   for course session c, room r, faculty f, time slot t
```

`X[c, r, f, t] = 1` means: the session of course `c` is scheduled in room `r`, taught by faculty `f`, during time slot `t`.

**Simplification for the MVP:** faculty is fixed per course in the seed data (`Course.faculty_id`), so in practice the model iterates `f` as a constant per course rather than a free dimension — this keeps the variable count tractable within the 36-hour budget. Student group and equipment are **not** separate indices; they are derived from `course_id` (a course has exactly one `student_group_id`) and checked as constraints against the chosen `room_id`, not modeled as extra solver dimensions. This is a deliberate scope decision — see ADR in `DECISION_LOG.md` if faculty flexibility becomes a stretch goal.

If a course has `sessions_per_week > 1`, each session is a separate instance of `c` with its own variable set (e.g., `CS201-session-1`, `CS201-session-2`).

## 4. Constraints

Hard constraints (must always hold) are documented in full in `CONSTRAINTS.md` §Hard Constraints and implemented in `optimization/constraints.py`. Summary of encoding style:

```python
# HC-2: a faculty member cannot teach two classes simultaneously
for f in faculty_list:
    for t in time_slots:
        model.Add(sum(X[c, r, f, t] for c in courses for r in rooms if course_faculty[c] == f) <= 1)
```

Each hard constraint in `CONSTRAINTS.md` becomes one `model.Add(...)` family in `constraints.py`.

## 5. Objective Function (Soft Constraints)

```
minimize:  Σ (penalty_weight_i * violation_i)   over all soft-constraint terms i
```

Soft constraints are documented in `CONSTRAINTS.md` §Soft Constraints. All penalty weights are **configurable** (passed via `POST /schedule/generate` `objective_weights`, see `API_SPECIFICATION.md`) and default to `1.0` unless otherwise noted — no weight is hardcoded as if it were a fixed, agreed-upon institutional priority.

```python
objective_terms = []
objective_terms.append(weight_faculty_idle * faculty_idle_penalty)
objective_terms.append(weight_room_utilization * room_underuse_penalty)
objective_terms.append(weight_workload_balance * workload_imbalance_penalty)
model.Minimize(sum(objective_terms))
```

## 6. Optimization / Quality Score

```
quality_score = 100 * (1 - normalized_soft_penalty)      # only computed when hard_violations == 0
```

`normalized_soft_penalty` is the achieved objective value divided by a documented worst-case upper bound for the current dataset size, clamped to `[0, 1]`. `hard_violations` is always reported separately and must be `0` for any schedule returned to the user (validated by `services/validator.py`, not just trusted from the solver — see `SYSTEM_ARCHITECTURE.md` §Validation).

## 7. Solver Behavior & Timeout

```python
solver = cp_model.CpSolver()
solver.parameters.max_time_in_seconds = request.solver_timeout_seconds or 60
status = solver.Solve(model)

if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
    # persist assignments, compute quality_score
elif status == cp_model.INFEASIBLE:
    raise NoFeasibleSolutionError(reasons=diagnose_infeasibility(model))
else:  # UNKNOWN — timeout without finding any feasible solution
    raise OptimizationTimeoutError()
```

- `OPTIMAL` / `FEASIBLE` → success path, `hard_violations = 0` by construction (hard constraints are solver constraints, not penalties).
- `INFEASIBLE` → CP-SAT has proven no assignment satisfies all hard constraints. See §8.
- `UNKNOWN` (timeout with no solution found) → `OPTIMIZATION_TIMEOUT` domain error, distinct from `INFEASIBLE` (we don't know if a solution exists, we just ran out of time).

## 8. No-Solution Handling

The system **never fabricates a partial or invalid schedule**. On `INFEASIBLE`:

1. Return the `NO_FEASIBLE_SOLUTION` domain error (see `API_CONTRACTS.md` error envelope).
2. Include a best-effort `reasons` list (heuristic diagnostics — e.g., "fewer LAB rooms than concurrent lab sessions required", "faculty X has zero available slots overlapping course Y's constraints"). This is diagnostic, not a formal minimal-infeasible-subset computation (that's a `FUTURE_ROADMAP.md` item — CP-SAT's `SufficientAssumptionsForInfeasibility` is a possible future implementation path but not committed for the MVP).
3. Suggest relaxable actions (add a compatible room, add time slots, adjust availability, relax a *soft* constraint) — never suggest relaxing a hard constraint silently.

## 9. Scheduling Flow (Full Generation)

```mermaid
flowchart TD
    A[Load institutional data] --> B[Build decision variables X c,r,f,t]
    B --> C[Add hard constraints]
    C --> D[Add soft-constraint objective terms]
    D --> E[Solve with CP-SAT, timeout N sec]
    E --> F{Status?}
    F -->|OPTIMAL/FEASIBLE| G[Compute quality_score]
    F -->|INFEASIBLE| H[Diagnose reasons, return NO_FEASIBLE_SOLUTION]
    F -->|UNKNOWN/timeout| I[Return OPTIMIZATION_TIMEOUT]
    G --> J[Validate zero hard violations]
    J --> K[Persist Schedule + Assignments]
    K --> L[Return ScheduleResponse]
```

## 10. Relationship to Dynamic Re-optimization

Full generation (this document) and localized re-optimization (`DYNAMIC_CONFLICT_RESOLUTION.md`) share the same `optimization/model.py` and `constraints.py` — re-optimization simply re-solves with (a) a restricted variable set limited to affected sessions and (b) all unaffected assignments injected as fixed constraints (`X[c,r,f,t] = 1` for frozen assignments). This is what makes it "localized" rather than a full regeneration.

## 11. What Is NOT Implemented (be honest about this in the demo)

- Multi-objective Pareto optimization — a single weighted-sum objective is used.
- Formal minimal-infeasible-subset diagnostics — reasons are heuristic.
- Faculty-as-a-free-variable (course→faculty is fixed in the seed data for MVP scope).
