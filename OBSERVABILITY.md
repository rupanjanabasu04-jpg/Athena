# OBSERVABILITY.md

Lightweight by design — enough to debug the demo live and to power the Analytics view, not a production monitoring stack.

## Logs

| Event | Logged By | Fields |
|---|---|---|
| Solver invocation (full generation) | `services/scheduler.py` | `event=schedule_generate`, `duration_ms`, `status` (OPTIMAL/FEASIBLE/INFEASIBLE/UNKNOWN), `quality_score` |
| Solver invocation (localized re-opt) | `services/conflict_resolver.py` | `event=conflict_resolve`, `disruption_id`, `duration_ms`, `alternatives_found` |
| API error | global exception handler in `main.py` | `event=api_error`, `path`, `status_code`, `error_code` |
| Conflict-resolution lifecycle | `routes/conflicts.py` | `event=disruption_detected \| disruption_analyzed \| disruption_resolved \| disruption_applied`, `disruption_id` |
| Health check | `routes/health.py` | not logged per-call (would be noisy); only failures logged |

Format: structured JSON lines to stdout (captured by Render's log viewer) — no external logging service integration for this MVP.

## Metrics (exposed via `GET /analytics` and used internally)

| Metric | Meaning | Source |
|---|---|---|
| `solver_duration` | Wall-clock time for the most recent full generation | `scheduler.py` |
| `schedule_quality` | Current `quality_score` (0–100) | `optimization/solver.py` output |
| `hard_constraint_violations` | Always expected to be 0 for any returned/persisted schedule | `services/validator.py` |
| `soft_constraint_penalty` | Raw objective value before normalization | `optimization/objectives.py` |
| `resource_utilization` | % utilization for rooms/faculty/equipment | aggregation query over `Assignment` |
| `affected_classes` | Count from the most recent impact analysis | `impact_analyzer.py` |
| `moved_classes` | Count of assignments changed by the most recent apply | `conflict_resolver.py` |
| `disruption_score` | Normalized measure of how disruptive the applied change was (derived from `disruption_penalty` in `RECOMMENDATION_ENGINE.md`) | `alternative_ranker.py` |

## Health Endpoint

`GET /health` (FR — implicit infra requirement) returns process liveness only; it does **not** check DB connectivity for the MVP (documented simplification — a DB-connectivity check is a natural P1 enhancement if time allows, see `TASK_BREAKDOWN.md`).

## What's Explicitly Not Built

External APM (Datadog/New Relic/etc.), distributed tracing, alerting/paging, log aggregation beyond the platform's built-in viewer. Reasonable for a 36-hour single-instance demo deployment.
