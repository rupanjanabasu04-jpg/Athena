# FUNCTIONAL_REQUIREMENTS.md

Priority key: **P0** = Critical (MVP blocker) · **P1** = Important (should ship) · **P2** = Nice-to-have (cut first under time pressure). Cross-reference: `MVP_SCOPE.md` for the strict cut line, `CONSTRAINTS.md` for constraint detail.

| ID | Name | Description | Priority | Acceptance Criteria |
|---|---|---|---|---|
| FR-01 | Institutional data representation | System can represent all core scheduling entities (see below) via the database and API. | P0 | All entities in `DATABASE_DESIGN.md` are persisted and retrievable via `GET` endpoints. |
| FR-02 | Represent courses/classes | Store course code, name, required sessions/week, duration, student group, required room type, required equipment. | P0 | `GET /courses` returns all seeded courses with these fields. |
| FR-03 | Represent faculty | Store faculty identity, department, max weekly load, availability. | P0 | `GET /faculty` returns all seeded faculty. |
| FR-04 | Represent rooms | Store room identity, capacity, room type. | P0 | `GET /rooms` returns all seeded rooms. |
| FR-05 | Represent laboratories | Labs are rooms with `room_type = LAB` and an optional equipment profile. | P0 | Seed data includes 2–3 labs distinguishable via `room_type`. |
| FR-06 | Represent equipment | Store equipment identity and which rooms/courses need it. | P1 | `GET /equipment` returns seeded equipment with room/course linkage. |
| FR-07 | Represent student groups | Store group identity and size (strength). | P0 | `GET /student-groups` returns all seeded groups. |
| FR-08 | Represent time slots | Store day + start/end time, forming the discrete scheduling grid. | P0 | `GET /time-slots` returns all seeded slots. |
| FR-09 | Represent faculty availability | Store which time slots a faculty member is available. | P0 | FacultyAvailability rows exist and are honored as a hard constraint (see HC-6). |
| FR-10 | Represent room availability | Store which time slots a room is available (e.g., maintenance blocks). | P1 | RoomAvailability rows exist and are honored as a hard constraint (see HC-7). |
| FR-11 | Represent room capacity | Room capacity is comparable against student group strength. | P0 | Solver rejects assignments where capacity < strength (HC-5). |
| FR-12 | Represent equipment requirements | Course-to-equipment requirement is stored and checked against room equipment. | P1 | Solver rejects assignments missing required equipment (HC-8). |
| FR-13 | Generate a valid timetable | `POST /schedule/generate` produces a complete assignment for all required course sessions. | P0 | Every course session in the seed dataset receives exactly one assignment, or the API returns `NO_FEASIBLE_SOLUTION` with reasons. |
| FR-14 | Enforce hard constraints | All 11 hard constraints in `CONSTRAINTS.md` hold for any returned schedule. | P0 | Automated test suite asserts zero hard-constraint violations on every generated schedule (see `TESTING_PLAN.md` #1–9). |
| FR-15 | Optimize soft constraints | The objective function penalizes soft-constraint violations per `CONSTRAINTS.md`. | P1 | Objective value reported in the API response and visibly improves over a naive baseline in a documented test case. |
| FR-16 | Calculate schedule quality score | A single 0–100 score summarizing constraint satisfaction is computed and returned. | P0 | `GET /schedule` and `POST /schedule/generate` responses include `quality_score`. |
| FR-17 | Detect conflicts | System can identify any hard-constraint violation in a given schedule state. | P0 | `POST /conflicts/detect` returns an empty list for a solver-generated schedule and a non-empty list for a manually corrupted one (test fixture). |
| FR-18 | Detect resource disruptions | System accepts a disruption event (e.g., resource unavailable) and records it. | P0 | `POST /conflicts/detect` (or dedicated disruption trigger, see `API_SPECIFICATION.md`) accepts a `Disruption` payload and persists it. |
| FR-19 | Analyze impact of a disruption | System computes the full affected set for a given disruption. | P0 | `POST /conflicts/analyze` returns affected classes, faculty, student groups, equipment for a seeded disruption. |
| FR-20 | Identify affected classes | Subset of FR-19: classes using the disrupted resource. | P0 | Verified via `IMPACT_ANALYSIS.md` example scenario and a unit test. |
| FR-21 | Identify affected faculty | Subset of FR-19: faculty teaching an affected class. | P0 | Same as above. |
| FR-22 | Identify affected student groups | Subset of FR-19: student groups enrolled in an affected class. | P0 | Same as above. |
| FR-23 | Identify affected equipment/resources | Subset of FR-19: equipment tied to the disrupted resource or affected classes. | P1 | Same as above. |
| FR-24 | Generate alternative solutions | System proposes ≥1 feasible alternative assignment for each affected class. | P0 | `POST /conflicts/resolve` returns 2–3 alternatives for the seeded Lab-2 scenario. |
| FR-25 | Rank alternative solutions | Alternatives are scored and ordered per `RECOMMENDATION_ENGINE.md`. | P0 | Each alternative in the API response carries a `score` and alternatives are sorted descending by score. |
| FR-26 | Recommend the best alternative | The top-ranked alternative is flagged as `recommended: true`. | P0 | Exactly one alternative per affected class is flagged recommended. |
| FR-27 | Explain a recommendation | The recommended alternative includes human-readable reasons. | P0 | Response includes a `reasons: string[]` field, non-empty, matching the checklist style in `RECOMMENDATION_ENGINE.md`. |
| FR-28 | Support localized re-optimization | Alternative generation re-solves only the affected slice, not the whole timetable. | P0 | Unaffected assignment IDs before and after `resolve` are byte-identical (see FR-29 test). |
| FR-29 | Preserve unaffected assignments | Assignments not touched by the disruption remain unchanged after apply. | P0 | Diff of pre/post schedule shows only affected-class assignment rows changed. |
| FR-30 | Handle no-feasible-solution cases | System reports infeasibility clearly instead of silently failing or fabricating a result. | P0 | `NO_FEASIBLE_SOLUTION` domain error returned with a `reasons` array (see `NO-SOLUTION BEHAVIOR` in `OPTIMIZATION_ENGINE.md`). |
| FR-31 | Provide analytics | System exposes utilization, quality, and disruption metrics. | P1 | `GET /analytics` returns the metric set defined in `OBSERVABILITY.md` and `API_SPECIFICATION.md`. |
| FR-32 | Provide a visual timetable | Frontend renders the schedule as a day/time grid. | P0 | Timetable page (`FRONTEND_PLAN.md`) renders all assignments with course/faculty/room/group labels. |

## Traceability

Every P0 requirement maps to at least one test in `TESTING_PLAN.md` and one demo step in `DEMO_SCRIPT.md`. Any FR not implemented by Hour 30 is either descoped in `MVP_SCOPE.md` or flagged in `RISK_REGISTER.md`.
