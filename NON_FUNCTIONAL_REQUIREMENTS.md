# NON_FUNCTIONAL_REQUIREMENTS.md

Expectations are calibrated to a 36-hour hackathon MVP running the `SEED_DATA_PLAN.md` dataset — not production institutional scale. Anything beyond this is `FUTURE_ROADMAP.md`.

## Performance

- Full timetable generation (≈30 courses, ≈150 required sessions) completes in **under 30 seconds** wall-clock, target **under 10 seconds**. CP-SAT solver timeout is capped at 60 seconds (`OPTIMIZATION_TIMEOUT` error beyond that — see `OPTIMIZATION_ENGINE.md`).
- Disruption impact analysis completes in **under 2 seconds**.
- Localized re-optimization (alternative generation for one disrupted resource) completes in **under 10 seconds**.
- Frontend initial load **under 3 seconds** on a broadband connection; subsequent navigation is client-side routed (React Router) and near-instant.

## Reliability

- The solver must never return a schedule that violates a hard constraint (zero tolerance — validated server-side before any response leaves the API, see `services/validator.py` in `BACKEND_PLAN.md`).
- If no feasible solution exists, the system fails **loudly and clearly** (FR-30) rather than returning a partial or invalid schedule.
- API uptime target during the judging window: best-effort, single-instance (no HA requirement for a hackathon MVP).

## Usability

- A judge with no prior context should understand what happened on screen within 10 seconds of any state change (solver running, disruption detected, recommendation shown).
- All destructive/consequential actions (apply recommendation, regenerate schedule) require an explicit click — no silent auto-apply.
- Loading, empty, and error states exist for every data-fetching view (`UI_UX_GUIDELINES.md`).

## Maintainability

- Backend layered per `BACKEND_PLAN.md` module structure (routes / services / optimization / models / schemas) so optimization logic is swappable independent of the API layer.
- Frontend components are typed (TypeScript) and API calls centralized in `services/api.ts` so a backend contract change touches one file.
- All non-obvious decisions logged in `DECISION_LOG.md` rather than left implicit in code.

## Scalability

- Not a design goal for this MVP beyond "the seed dataset solves comfortably." The data model does not preclude scaling (indexed foreign keys, no N+1-by-design queries), but no load testing is planned. Documented as a `FUTURE_ROADMAP.md` item.

## Security

- Practical, MVP-appropriate baseline only — no authentication system. Full detail in `SECURITY.md`.

## Availability

- No uptime SLA. Acceptable for the demo environment to require a manual restart between judging sessions if needed. Health check (`GET /health`) exists so this is at least detectable.

## Portability

- Local development must work identically to the deployed environment modulo environment variables (`ENVIRONMENT_SETUP.md`, `.env.example`).
