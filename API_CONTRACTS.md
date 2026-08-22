# API_CONTRACTS.md

**This document is the source of truth for frontend/backend data exchange** (see `PROJECT_MASTER_PLAN.md` Source of Truth Map). Backend Pydantic schemas (`backend/app/schemas/*.py`) and frontend TypeScript types (`frontend/src/types/index.ts`) must both match these shapes exactly. These examples double as **mock JSON fixtures** so Member 5 (Frontend) can build UI against static data before Member 4's (Backend) endpoints are live — see ADR-007 in `DECISION_LOG.md`.

## Course
```json
{
  "id": "c-001",
  "code": "CS201",
  "name": "Data Structures",
  "student_group_id": "sg-01",
  "faculty_id": "f-03",
  "sessions_per_week": 3,
  "duration_minutes": 60,
  "required_room_type": "STANDARD",
  "required_equipment_ids": []
}
```

## Faculty
```json
{
  "id": "f-03",
  "name": "Dr. Meera Rao",
  "department": "Computer Science",
  "max_weekly_load": 18
}
```

## Room
```json
{
  "id": "r-02",
  "name": "Lab-2",
  "room_type": "LAB",
  "capacity": 40
}
```

## Equipment
```json
{
  "id": "e-01",
  "name": "Oscilloscope Set",
  "room_id": "r-02"
}
```

## StudentGroup
```json
{
  "id": "sg-01",
  "name": "CSE-2A",
  "strength": 55
}
```

## TimeSlot
```json
{
  "id": "t-11",
  "day_of_week": "TUESDAY",
  "start_time": "14:00",
  "end_time": "16:00"
}
```

## Assignment
```json
{
  "id": "a-014",
  "schedule_id": "s-01",
  "course_id": "c-001",
  "faculty_id": "f-03",
  "room_id": "r-02",
  "time_slot_id": "t-11",
  "frozen": false
}
```

## Schedule (`ScheduleResponse`)
```json
{
  "id": "s-01",
  "status": "ACTIVE",
  "quality_score": 88.2,
  "hard_violations": 0,
  "solver_duration_ms": 4230,
  "created_at": "2026-08-22T09:00:00Z",
  "assignments": [ /* Assignment[] */ ]
}
```

## Disruption
```json
{
  "id": "d-01",
  "resource_type": "ROOM",
  "resource_id": "r-02",
  "status": "DETECTED",
  "triggered_at": "2026-08-22T10:05:00Z"
}
```
`resource_type` ∈ `ROOM | FACULTY | EQUIPMENT`. `status` ∈ `DETECTED | ANALYZED | RESOLVED | APPLIED`.

## Conflict
```json
{
  "id": "cf-01",
  "disruption_id": "d-01",
  "assignment_id": "a-014",
  "severity": "HIGH"
}
```
`severity` ∈ `LOW | MEDIUM | HIGH`.

## ImpactAnalysis
```json
{
  "disruption_id": "d-01",
  "affected_classes": [ { "assignment_id": "a-014", "course_code": "CS201" } ],
  "affected_faculty": [ { "faculty_id": "f-03", "name": "Dr. Meera Rao" } ],
  "affected_student_groups": [ { "student_group_id": "sg-01", "name": "CSE-2A" } ],
  "affected_equipment": [ { "equipment_id": "e-01", "name": "Oscilloscope Set" } ]
}
```

## Alternative / Recommendation
```json
{
  "id": "rec-01",
  "disruption_id": "d-01",
  "original_assignment_id": "a-014",
  "alternative_room_id": "r-05",
  "alternative_time_slot_id": "t-11",
  "score": 0.92,
  "is_recommended": true,
  "applied": false,
  "reasons": [
    "Faculty available",
    "Room capacity sufficient",
    "Required equipment available",
    "No student group conflict",
    "Minimal disruption",
    "Only one existing assignment moved"
  ]
}
```

## Analytics
```json
{
  "schedule_id": "s-02",
  "quality_score": 91.4,
  "resource_utilization": { "rooms": 68.0, "faculty": 74.5, "equipment": 40.0 },
  "constraint_stats": { "hard_violations": 0, "soft_penalty": 12.3 },
  "moved_classes": 1,
  "disruption_score": 0.08,
  "before": { "quality_score": 88.2 },
  "after": { "quality_score": 91.4 }
}
```

## Standard Error Envelope
```json
{
  "error": "NO_FEASIBLE_SOLUTION",
  "message": "No feasible schedule exists under current hard constraints.",
  "reasons": ["Insufficient LAB rooms for required lab sessions"]
}
```
`error` is one of the HTTP-level names (`400`/`404`/`409`/`422`/`500` map to generic messages when no domain code applies) or one of the domain codes: `NO_FEASIBLE_SOLUTION`, `INVALID_CONSTRAINT_CONFIGURATION`, `RESOURCE_UNAVAILABLE`, `INVALID_SCHEDULE`, `OPTIMIZATION_TIMEOUT`. Full mapping in `API_SPECIFICATION.md`.

## Naming Consistency Rules

1. Entity field names are `snake_case` in JSON (matches Python/Pydantic); the frontend converts to `camelCase` only inside typed access helpers if desired, but the wire format is always `snake_case`.
2. IDs are always strings, prefixed by convention for readability in mocks (`c-`, `f-`, `r-`, `sg-`, `t-`, `a-`, `d-`, `cf-`, `rec-`, `s-`) — the real database uses UUIDs; prefixes are illustrative only in this document.
3. Enum values are `UPPER_SNAKE_CASE` strings (`STANDARD`, `LAB`, `ROOM`, `DETECTED`, `HIGH`, etc.).
4. Every list endpoint returns `{ "items": [...], "count": number }` — never a bare array.
