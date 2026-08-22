# RECOMMENDATION_ENGINE.md

Detail behind `POST /conflicts/resolve` (FR-24 through FR-27). Implemented in `backend/app/services/alternative_ranker.py`, fed by the localized re-optimization in `services/conflict_resolver.py`.

## 1. Where Alternatives Come From

For each affected assignment, the localized CP-SAT re-solve (see `DYNAMIC_CONFLICT_RESOLUTION.md` §4) can return more than one feasible `(room, time_slot)` pair within its timeout budget — CP-SAT is configured to collect the top-N distinct feasible solutions for the affected sub-problem (N = 3 for the MVP demo) rather than stopping at the first. Each of these becomes a candidate `Recommendation` row.

## 2. Scoring Model

```
score = w1*feasibility
      + w2*(1 - disruption_penalty)
      + w3*resource_efficiency
      + w4*(1 - student_impact)
      + w5*(1 - faculty_impact)
```

All terms are normalized to `[0, 1]` before weighting. **All weights `w1..w5` are configurable**, not fixed institutional truths — MVP defaults below are a documented starting point, not a claim of correctness:

| Weight | Default | Meaning |
|---|---|---|
| `w1` feasibility | 1.0 | Always 1 for any candidate returned (infeasible candidates are never generated) — included for API symmetry/future use (e.g., partial-feasibility scoring). |
| `w2` disruption penalty | 1.0 | Penalizes alternatives that require moving additional already-scheduled assignments beyond the directly affected one. |
| `w3` resource efficiency | 0.5 | Rewards alternatives that don't waste room capacity or leave equipment mismatched. |
| `w4` student impact | 0.75 | Penalizes alternatives that create new gaps or clashes for the affected student group's other classes. |
| `w5` faculty impact | 0.75 | Penalizes alternatives that create new gaps or clashes for the affected faculty member's other classes. |

**TODO (Member 3, before Hour 18):** confirm final default weight values against actual seed-data behavior; the values above are a reasonable starting point, not empirically tuned.

## 3. Term Definitions

- **`disruption_penalty`** = (number of additional assignments that must move to accommodate this alternative) / (affected assignment count). For the common case of a single class relocating with nothing else moving, this is `0`.
- **`resource_efficiency`** = `1 - (chosen_room.capacity - student_group.strength) / chosen_room.capacity`, i.e., less wasted capacity scores higher; equipment mismatch is impossible by construction (HC-8 pre-filtering), so it does not appear as a separate penalty term.
- **`student_impact`** / **`faculty_impact`** = normalized count of newly introduced idle gaps or back-to-back cross-campus-style inconvenience for the affected group/faculty (MVP heuristic: 0 if the new slot doesn't create an additional gap in that day's schedule, else a small fixed penalty — a fuller idle-gap model is `FUTURE_ROADMAP.md`).

## 4. Ranking & Recommendation

- All candidate `Recommendation` rows for a given affected assignment are sorted descending by `score`.
- The top one gets `is_recommended = true`.
- Ties are broken by lowest `disruption_penalty`, then earliest generated candidate (deterministic ordering, no randomness in what the demo shows).

## 5. Explainability

Every recommended alternative carries a `reasons: string[]` array generated from the same signals used to score it — this is not free-text generation, it's a checklist derived from which hard constraints are satisfied and which soft-constraint terms scored well:

```
✓ Faculty available
✓ Room capacity sufficient
✓ Required equipment available
✓ Student group has no conflict
✓ Room available
✓ Minimal disruption
✓ Only one existing assignment moved
```

Reasons are generated programmatically (`reasons.append("Faculty available")` when the faculty-availability check passed, etc.) — never fabricated after the fact. Non-recommended alternatives also carry reasons, but typically fewer (e.g., "Two existing assignments moved" instead of "Only one existing assignment moved") so the UI can show *why* it ranked lower, not just that it did.

## 6. What This Engine Does NOT Do

- It does not use an LLM to generate explanations — see ADR-006, `DECISION_LOG.md`, and `JUDGE_QA.md`.
- It does not learn preferences over time (no historical weighting) — `FUTURE_ROADMAP.md`.
- It does not consider alternatives outside the directly affected assignments unless the localized re-solve genuinely requires moving a second assignment to make the first one feasible (captured by `disruption_penalty`, not hidden).
