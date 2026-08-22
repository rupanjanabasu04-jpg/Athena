# CONSTRAINTS.md

**Source of truth for scheduling constraints** (see `PROJECT_MASTER_PLAN.md` Source of Truth Map). If any other document's constraint description conflicts with this one, this file wins.

## Hard Constraints (MUST always hold — zero tolerance)

| ID | Constraint | Meaning | Implementation Approach | Validation | Priority |
|---|---|---|---|---|---|
| HC-1 | Every required session assigned | Every course session in the input must receive exactly one `(room, faculty, time_slot)` triple. | `model.Add(sum(X[c,r,f,t] for r,f,t) == 1)` per session | Post-solve count check | P0 |
| HC-2 | No faculty double-booking | A faculty member teaches at most one class per time slot. | Sum over rooms/courses for fixed `(f,t)` ≤ 1 | `Assignment(faculty_id, time_slot_id)` uniqueness (app + DB) | P0 |
| HC-3 | No room double-booking | A room hosts at most one class per time slot. | Sum over courses/faculty for fixed `(r,t)` ≤ 1 | `Assignment(room_id, time_slot_id)` uniqueness | P0 |
| HC-4 | No student group double-booking | A student group attends at most one class per time slot. | Sum over rooms/faculty for fixed `(student_group(c), t)` ≤ 1 | Join through `Course.student_group_id` | P0 |
| HC-5 | Room capacity ≥ group strength | `Room.capacity >= StudentGroup.strength` for any assignment. | Pre-filter feasible `(c, r)` pairs before variable creation | Validator re-checks post-solve | P0 |
| HC-6 | Faculty availability | Faculty only assigned during available time slots. | Pre-filter feasible `(f, t)` pairs from `FacultyAvailability` | Validator re-checks post-solve | P0 |
| HC-7 | Room availability | Room only assigned during available time slots. | Pre-filter feasible `(r, t)` pairs from `RoomAvailability` | Validator re-checks post-solve | P1 |
| HC-8 | Required equipment available | If a course requires equipment, the assigned room must have it. | Pre-filter feasible `(c, r)` pairs from `CourseRequirement` vs `Equipment.room_id` | Validator re-checks post-solve | P1 |
| HC-9 | Lab compatibility | Lab courses use rooms with `room_type = LAB`. | Pre-filter feasible `(c, r)` pairs | Validator re-checks post-solve | P0 |
| HC-10 | Duration fits time slot | `Course.duration_minutes` must fit within the chosen `TimeSlot` span. | Pre-filter feasible `(c, t)` pairs (MVP: all seed time slots have a uniform duration, so this reduces to an equality check — documented simplification) | Validator re-checks post-solve | P1 |
| HC-11 | Room type matches requirement | `Course.required_room_type` must equal the assigned `Room.room_type`. | Same pre-filter as HC-9, generalized to `STANDARD` too | Validator re-checks post-solve | P0 |

**Enforcement pattern:** wherever practical, infeasible `(course, room, faculty, time_slot)` combinations are excluded from variable creation entirely (pre-filtering) rather than created and then constrained to zero — this keeps the model smaller and faster to solve, which matters under the 36-hour/demo-time budget. HC-1 through HC-4 are true solver constraints since they involve sums across the live variable set.

## Soft Constraints (optimization objectives — penalties, not correctness)

| ID | Objective | Direction | MVP Status |
|---|---|---|---|
| SC-1 | Minimize faculty idle gaps | minimize | **MUST IMPLEMENT** |
| SC-2 | Minimize student idle gaps | minimize | SHOULD IMPLEMENT |
| SC-3 | Minimize room capacity wastage | minimize | SHOULD IMPLEMENT |
| SC-4 | Maximize room utilization | maximize | **MUST IMPLEMENT** |
| SC-5 | Balance faculty workload | balance | **MUST IMPLEMENT** |
| SC-6 | Minimize unnecessary movement/resource changes | minimize | OPTIONAL/FUTURE (relevant mainly to re-optimization, see SC-10) |
| SC-7 | Minimize schedule disruption during re-optimization | minimize | **MUST IMPLEMENT** (this is the project's core differentiator — see `DYNAMIC_CONFLICT_RESOLUTION.md`) |
| SC-8 | Prefer preferred faculty time slots | preference | OPTIONAL/FUTURE |
| SC-9 | Prefer preferred room assignments | preference | OPTIONAL/FUTURE |
| SC-10 | Minimize number of moved classes during disruption recovery | minimize | **MUST IMPLEMENT** (same rationale as SC-7; primary metric shown in the demo) |

Do not claim SC-2/3/6/8/9 are implemented unless the team actually ships them — they default to **SHOULD/OPTIONAL** specifically so cutting them under time pressure is not a scope violation. See `MVP_SCOPE.md`.

## Hard vs. Soft — Why the Line Is Where It Is

Hard constraints represent physical/logical impossibilities (two classes cannot occupy the same room at the same time) — violating them makes a schedule *invalid*, not merely *suboptimal*. Soft constraints represent preferences that trade off against each other — violating them makes a schedule *worse*, never *invalid*. This distinction is what allows FR-30's no-solution behavior: infeasibility is only ever about hard constraints; soft constraints can always be relaxed to find *some* feasible schedule.

## Relaxation Guidance (for `NO_FEASIBLE_SOLUTION` cases)

When infeasible, the system suggests relaxing **soft** constraints or adding **resources** — never silently relaxing a **hard** constraint. See `OPTIMIZATION_ENGINE.md` §8 and `API_CONTRACTS.md` error envelope.
