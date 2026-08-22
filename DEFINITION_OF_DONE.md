# DEFINITION_OF_DONE.md

## Project-Wide Definition of Done

The project is done when:

- [ ] `DEMO_SCRIPT.md` runs end-to-end against the **deployed** environment without manual intervention, twice in a row.
- [ ] All P0 tasks in `TASK_BREAKDOWN.md` are complete.
- [ ] `TESTING_PLAN.md` P0-relevant tests (categories 1–9, 12, 14, 15, 16) pass.
- [ ] Zero hard-constraint violations are possible to observe in the deployed app (validated, not assumed).
- [ ] No secrets are committed to the repository.
- [ ] All documentation files listed in `PROJECT_MASTER_PLAN.md` §Document Index exist and are internally consistent (see the audit checklist at the end of this planning pass).

## Feature-Level Definition of Done

### Scheduler is done when:
- Valid input accepted (real seed data loads without error).
- Hard constraints enforced (zero violations across the full constraint matrix, `TESTING_PLAN.md` #1–8).
- Timetable generated (every required session assigned, or a clear `NO_FEASIBLE_SOLUTION`).
- Score calculated (`quality_score` present and meaningful).
- No-solution case handled (FR-30, `TESTING_PLAN.md` #15).
- Tests pass (`TESTING_PLAN.md` #9).
- API works (`POST /schedule/generate`, `GET /schedule` match `API_SPECIFICATION.md`).

### Conflict/Recommendation engine is done when:
- Disruption detection works for the seeded Lab-2 scenario (and ideally generalizes to any `ROOM`/`FACULTY` resource).
- Impact analysis matches the known fixture answer for the seeded scenario.
- Localized re-optimization provably preserves unaffected assignments (FR-29 test passes).
- At least one alternative is generated and ranked for every affected assignment in the seeded scenario.
- The recommended alternative carries non-empty, accurate `reasons`.
- Apply updates the schedule and reports `moved_assignments`/`preserved_assignments` correctly.

### Backend API is done when:
- Every endpoint in `API_SPECIFICATION.md` is implemented and matches its documented request/response shape.
- Every documented error case returns the correct status code and error envelope.
- `TESTING_PLAN.md` #16 (API validation) passes.

### Frontend is done when:
- All six views render with real (not mock) data.
- Loading, empty, and error states exist for every data-fetching view.
- The full demo click-path in `DEMO_SCRIPT.md` is reachable through the UI alone.
- `TESTING_PLAN.md` #18 passes.

### Database/DevOps is done when:
- Schema matches `DATABASE_DESIGN.md`.
- Seed script is idempotent and produces the guaranteed demo scenario (`SEED_DATA_PLAN.md` §3).
- `DEPLOYMENT_PLAN.md` checklist is fully checked against the live URLs.
- `TESTING_PLAN.md` #17 passes.

## Non-Negotiable Gates

Regardless of time pressure, these never get cut: zero hard-constraint violations in any returned schedule, honest `NO_FEASIBLE_SOLUTION` reporting (never a fabricated schedule), and human-approved apply (never auto-apply without a click). See `PROJECT_SCOPE.md` and `MVP_SCOPE.md` if something else needs to be cut to protect these.
