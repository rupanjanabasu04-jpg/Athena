# DATABASE_DESIGN.md

PostgreSQL, accessed through SQLAlchemy (`backend/app/models/*.py`). This document is the entity-level source of truth for schema work; naming here must match `API_CONTRACTS.md` and `API_SPECIFICATION.md` exactly.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    STUDENT_GROUP ||--o{ COURSE : "enrolled in"
    FACULTY ||--o{ COURSE : "teaches"
    ROOM ||--o{ ROOM_AVAILABILITY : "has"
    FACULTY ||--o{ FACULTY_AVAILABILITY : "has"
    COURSE ||--o{ COURSE_REQUIREMENT : "requires"
    EQUIPMENT ||--o{ COURSE_REQUIREMENT : "required by"
    SCHEDULE ||--o{ ASSIGNMENT : "contains"
    COURSE ||--o{ ASSIGNMENT : "scheduled as"
    FACULTY ||--o{ ASSIGNMENT : "assigned to"
    ROOM ||--o{ ASSIGNMENT : "assigned to"
    TIME_SLOT ||--o{ ASSIGNMENT : "assigned to"
    DISRUPTION ||--o{ CONFLICT : "causes"
    ASSIGNMENT ||--o{ CONFLICT : "involved in"
    DISRUPTION ||--o{ RECOMMENDATION : "resolved by"
    ASSIGNMENT ||--o{ RECOMMENDATION : "alternative for"

    STUDENT_GROUP {
        uuid id PK
        string name
        int strength
    }
    FACULTY {
        uuid id PK
        string name
        string department
        int max_weekly_load
    }
    ROOM {
        uuid id PK
        string name
        string room_type
        int capacity
    }
    EQUIPMENT {
        uuid id PK
        string name
        uuid room_id FK
    }
    TIME_SLOT {
        uuid id PK
        string day_of_week
        time start_time
        time end_time
    }
    COURSE {
        uuid id PK
        string code
        string name
        uuid student_group_id FK
        uuid faculty_id FK
        int sessions_per_week
        int duration_minutes
        string required_room_type
    }
    COURSE_REQUIREMENT {
        uuid id PK
        uuid course_id FK
        uuid equipment_id FK
    }
    FACULTY_AVAILABILITY {
        uuid id PK
        uuid faculty_id FK
        uuid time_slot_id FK
        boolean is_available
    }
    ROOM_AVAILABILITY {
        uuid id PK
        uuid room_id FK
        uuid time_slot_id FK
        boolean is_available
    }
    SCHEDULE {
        uuid id PK
        string status
        float quality_score
        int hard_violations
        timestamp created_at
    }
    ASSIGNMENT {
        uuid id PK
        uuid schedule_id FK
        uuid course_id FK
        uuid faculty_id FK
        uuid room_id FK
        uuid time_slot_id FK
        boolean frozen
    }
    DISRUPTION {
        uuid id PK
        string resource_type
        uuid resource_id
        string status
        timestamp triggered_at
    }
    CONFLICT {
        uuid id PK
        uuid disruption_id FK
        uuid assignment_id FK
        string severity
    }
    RECOMMENDATION {
        uuid id PK
        uuid disruption_id FK
        uuid original_assignment_id FK
        uuid alternative_room_id FK
        uuid alternative_time_slot_id FK
        float score
        boolean is_recommended
        boolean applied
        string reasons
    }
```

## 2. Entity Notes

| Entity | Notes |
|---|---|
| **Course** | `required_room_type` is either `STANDARD` or `LAB`; equipment needs live in `CourseRequirement`, not inline, to allow multiple equipment items per course. |
| **StudentGroup** | `strength` is checked against `Room.capacity` (HC-5). |
| **Room** | Laboratories are `Room` rows with `room_type = LAB`; `Equipment` optionally belongs to a room (fixed lab equipment) — course-level requirements are matched against the room's equipment set. |
| **TimeSlot** | Discrete grid cell; seed data uses 5 days × 4–6 slots/day (see `SEED_DATA_PLAN.md`). |
| **FacultyAvailability / RoomAvailability** | Sparse — absence of a row for a (faculty/room, time_slot) pair is treated as **available by default**; an explicit row with `is_available = false` marks an exception. This keeps seed data small (documented convention, not a DB-level default). |
| **Schedule** | One row per generated timetable "version." `status` ∈ `{DRAFT, ACTIVE}`. Only one `ACTIVE` schedule at a time for the MVP. |
| **Assignment** | The realization of `X[c,r,f,t]=1` (see `OPTIMIZATION_ENGINE.md`) as a persisted row. `frozen = true` marks assignments preserved during a localized re-optimization (FR-29). |
| **Disruption** | `resource_type` ∈ `{ROOM, FACULTY, EQUIPMENT}`; `resource_id` is a foreign key to the relevant table (not enforced by a DB constraint since it's polymorphic — validated in the service layer). |
| **Conflict** | Represents a hard-constraint violation caused by a `Disruption` on a specific `Assignment`. Distinct from `Recommendation` — a `Conflict` is the *problem*, a `Recommendation` is a *candidate fix*. |
| **Recommendation** | One row per candidate alternative for one affected assignment; `is_recommended` flags the top-ranked one (FR-26); `applied` flips to true once acted on (FR-28/29). |

## 3. Keys & Indexing

- All primary keys are UUIDs (`gen_random_uuid()` default at the DB level, or app-generated — TODO: confirm in `ENVIRONMENT_SETUP.md` which approach Member 6 implements first).
- Foreign keys enforced at the DB level via SQLAlchemy relationships; `ON DELETE CASCADE` for child rows that have no meaning without their parent (e.g., `CourseRequirement`, `Conflict`), `ON DELETE RESTRICT` elsewhere.
- Indexes: `Assignment(schedule_id)`, `Assignment(course_id)`, `Assignment(faculty_id, time_slot_id)`, `Assignment(room_id, time_slot_id)` — the last two directly support hard-constraint collision checks (HC-2, HC-3).
- Unique constraint candidates (enforced in the app layer for MVP speed, documented here as the intended DB-level constraint for a non-hackathon build): `(faculty_id, time_slot_id, schedule_id)` and `(room_id, time_slot_id, schedule_id)` on `Assignment`, since a solver bug should never be able to write a collision even if validation is bypassed.

## 4. Constraints Recap

Full constraint semantics live in `CONSTRAINTS.md`; this table only maps constraints to the schema elements that enforce them.

| Hard Constraint | Enforced Via |
|---|---|
| HC-1 Every session assigned | Application-level: session count check post-solve |
| HC-2 Faculty no double-booking | `Assignment(faculty_id, time_slot_id)` uniqueness |
| HC-3 Room no double-booking | `Assignment(room_id, time_slot_id)` uniqueness |
| HC-4 Student group no double-booking | `Assignment` join through `Course.student_group_id` + `time_slot_id` uniqueness |
| HC-5 Capacity ≥ strength | `Room.capacity` vs `StudentGroup.strength` at solve time |
| HC-6 Faculty availability | `FacultyAvailability` |
| HC-7 Room availability | `RoomAvailability` |
| HC-8 Equipment available | `CourseRequirement` vs `Equipment.room_id` |
| HC-9 Lab compatibility | `Course.required_room_type` vs `Room.room_type` |
| HC-10 Duration fits slot | `Course.duration_minutes` vs `TimeSlot` span |
| HC-11 Room type match | `Course.required_room_type` vs `Room.room_type` |

## 5. Seed Data

Volume and scenario detail owned by `SEED_DATA_PLAN.md`; this document only guarantees the schema can hold it.
