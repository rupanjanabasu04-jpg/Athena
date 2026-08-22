# TESTING_PLAN.md

Focus is business logic correctness (the solver never violates a hard constraint; disruption recovery actually preserves unaffected assignments), not superficial line coverage. Owner: Member 6 (QA), with test authorship shared by whoever owns the relevant module (see `TASK_BREAKDOWN.md`).

## 1. Minimum Test Matrix (maps 1:1 to the 18 required categories)

| # | Category | Type | Location | Asserts |
|---|---|---|---|---|
| 1 | Faculty collision | Unit (pytest) | `tests/test_constraints.py` | Two sessions for the same faculty at the same time slot is never in a solved schedule (HC-2). |
| 2 | Room collision | Unit | `tests/test_constraints.py` | Two sessions in the same room at the same time slot is never in a solved schedule (HC-3). |
| 3 | Student group collision | Unit | `tests/test_constraints.py` | Two sessions for the same student group at the same time slot is never in a solved schedule (HC-4). |
| 4 | Capacity violation | Unit | `tests/test_constraints.py` | No assignment has `room.capacity < student_group.strength` (HC-5). |
| 5 | Faculty availability | Unit | `tests/test_constraints.py` | No assignment falls in a time slot where `FacultyAvailability.is_available = false` (HC-6). |
| 6 | Room availability | Unit | `tests/test_constraints.py` | No assignment falls in a time slot where `RoomAvailability.is_available = false` (HC-7). |
| 7 | Equipment requirement | Unit | `tests/test_constraints.py` | Every course with a `CourseRequirement` is assigned a room providing that equipment (HC-8). |
| 8 | Lab requirement | Unit | `tests/test_constraints.py` | Every course with `required_room_type = LAB` is assigned a room with `room_type = LAB` (HC-9/11). |
| 9 | Valid timetable generation | Integration | `tests/test_scheduler.py` | `POST /schedule/generate` on seed data returns `hard_violations: 0` and assigns every required session (HC-1, FR-13). |
| 10 | Conflict detection | Unit | `tests/test_conflict_resolver.py` | `POST /conflicts/detect` on a corrupted fixture schedule returns the exact expected conflict set. |
| 11 | Impact analysis | Unit | `tests/test_impact_analyzer.py` | Given the seeded Lab-2 scenario, `affected_classes/faculty/student_groups` exactly match the known fixture answer. |
| 12 | Alternative generation | Integration | `tests/test_conflict_resolver.py` | `POST /conflicts/resolve` on the seeded Lab-2 scenario returns ≥1 alternative per affected assignment. |
| 13 | Recommendation ranking | Unit | `tests/test_alternative_ranker.py` | Alternatives are sorted descending by `score`; exactly one `is_recommended = true` per affected assignment. |
| 14 | Localized re-optimization | Integration | `tests/test_conflict_resolver.py` | After `apply`, all assignment IDs not tied to the disruption are byte-identical to before (FR-29). |
| 15 | No feasible solution | Unit | `tests/test_scheduler.py` | An intentionally over-constrained fixture (e.g., more lab sessions than lab-room-time-slot combinations) returns `NO_FEASIBLE_SOLUTION` with a non-empty `reasons` list, never a fabricated schedule. |
| 16 | API validation | API (httpx/TestClient) | `tests/test_api_*.py` | Malformed requests return `422`; unknown IDs return `404`; double-detect returns `409`. |
| 17 | Database operations | Integration | `tests/test_database.py` | Seed script is idempotent (re-running does not duplicate rows); FK constraints reject orphaned rows. |
| 18 | Frontend critical interactions | Component (Vitest/RTL or equivalent) | `frontend/src/**/*.test.tsx` | Generate button triggers the mutation and shows `OptimizationProgress`; Apply button is disabled until an alternative is selected/available; `ErrorState` renders the domain error message. |

## 2. Unit Tests

Cover: constraint predicates (each HC in isolation via small synthetic fixtures, not just the full seed dataset — faster to debug), scoring math in `alternative_ranker.py`, impact-set computation in `impact_analyzer.py`.

## 3. Integration Tests

Cover: full `POST /schedule/generate` → DB round trip, full disruption pipeline `detect → analyze → resolve → apply` against a seeded test database (separate from dev/demo DB — see `ENVIRONMENT_SETUP.md`).

## 4. API Tests

`httpx.AsyncClient` / FastAPI `TestClient` against the real router stack (not mocked services) for at least one happy-path and one error-path per endpoint in `API_SPECIFICATION.md`.

## 5. Optimization Tests

Beyond the constraint matrix: solver timeout behavior (force a low `solver_timeout_seconds` against a hard fixture, assert `OPTIMIZATION_TIMEOUT` rather than a hang), and a benchmark test asserting the seed dataset solves within the performance budget in `NON_FUNCTIONAL_REQUIREMENTS.md`.

## 6. Conflict Tests

Covered by items 10–15 above; additionally, a "double disruption" test (two resources disrupted before either is resolved) to confirm the system degrades gracefully (documented as a known edge case — see `RISK_REGISTER.md` if this proves flaky under time pressure, in which case it's acceptable to restrict the demo to one active disruption at a time and note this in `MVP_SCOPE.md`).

## 7. Frontend Tests

Item 18 above — kept intentionally small and targeted at the interactions that would embarrass the team if broken live during judging (Generate, Apply, error rendering).

## 8. Manual QA

A written checklist (owned by Member 6) run before Hour 33 (Deployment) and again before Hour 35 (Demo rehearsal): every step of `DEMO_SCRIPT.md` executed manually against the deployed environment, not just localhost.

## 9. Demo Smoke Test

A 2-minute automated or manual script run immediately before judging: `GET /health` returns 200, `POST /schedule/generate` succeeds, the seeded Lab-2 disruption flow completes end to end, frontend loads with no console errors. This is the last gate before presenting — see `DEPLOYMENT_PLAN.md` §Smoke Testing.

## 10. What Is Explicitly NOT Tested

Load/performance at non-seed scale, cross-browser compatibility beyond the demo machine's browser, accessibility audit beyond basic semantic HTML/keyboard nav. These are `FUTURE_ROADMAP.md` items, not oversights.
