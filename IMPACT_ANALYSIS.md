# IMPACT_ANALYSIS.md

Detail behind `POST /conflicts/analyze` (FR-19 through FR-23). Implemented in `backend/app/services/impact_analyzer.py`.

## 1. What "Impact" Means

Given a `Disruption` (a resource that has become unavailable), impact analysis answers: **which parts of the live schedule does this actually touch?** Precision matters — over-reporting affected entities defeats the purpose of localized recovery (it would look like the whole schedule broke), and under-reporting risks leaving a real conflict unresolved.

## 2. Resolution Steps

Given `disruption.resource_type` and `disruption.resource_id`:

1. **Affected assignments** — query `Assignment` rows in the `ACTIVE` schedule where the disrupted resource participates:
   - `resource_type = ROOM` → `Assignment.room_id = resource_id`
   - `resource_type = FACULTY` → `Assignment.faculty_id = resource_id`
   - `resource_type = EQUIPMENT` → assignments whose `Course` has a `CourseRequirement` on that equipment AND whose current room provided it (i.e., the room being disrupted's equipment, or a directly disrupted equipment item)
2. **Affected classes** — the `Course` (and specific session) for each affected assignment. (FR-20)
3. **Affected faculty** — the distinct `Faculty` teaching each affected assignment. (FR-21)
4. **Affected student groups** — the distinct `StudentGroup` enrolled in each affected assignment's course. (FR-22)
5. **Affected equipment** — any `Equipment` tied to the affected assignments' rooms/courses that is now orphaned or also needs relocation. (FR-23)

## 3. Example — Lab-2 Becomes Unavailable

```mermaid
flowchart LR
    D[Disruption: Lab-2 unavailable] --> A1[Assignment a-014: CS201 Tue 2-4pm]
    D --> A2[Assignment a-027: CS340 Thu 10am-12pm]
    A1 --> C1[Affected Class: CS201]
    A1 --> F1[Affected Faculty: Dr. Rao]
    A1 --> G1[Affected Group: CSE-2A]
    A2 --> C2[Affected Class: CS340]
    A2 --> F2[Affected Faculty: Dr. Iyer]
    A2 --> G2[Affected Group: CSE-3B]
    A1 --> E1[Affected Equipment: Oscilloscope Set]
```

This matches the seed dataset's guaranteed demo scenario (`SEED_DATA_PLAN.md`): at least two classes depend on Lab-2 so the impact analysis has something real to show.

## 4. Response Shape

See `API_CONTRACTS.md` `ImpactAnalysis`. Repeated here for emphasis: the response is **exhaustive but scoped** — every affected entity is listed once (deduplicated), and nothing outside the disruption's actual reach is included.

## 5. What Impact Analysis Does NOT Do

It does not propose fixes — that's `RECOMMENDATION_ENGINE.md`'s job. It is a pure read/analysis step; it does not mutate the schedule (no assignments are frozen or changed during analysis — freezing happens at the start of the *resolve* step, see `DYNAMIC_CONFLICT_RESOLUTION.md` §4).

## 6. Edge Cases

| Case | Behavior |
|---|---|
| Disrupted resource has zero current assignments | `affected_classes` etc. are all empty; disruption is still recorded (harmless no-op impact). |
| Disrupted resource is shared across many classes | All are listed; this is expected to produce a "high blast radius" warning in the UI (severity badges — `UI_UX_GUIDELINES.md`). |
| Same resource disrupted twice | Second call reuses/updates the existing `Disruption` row rather than creating a duplicate (`409` guard in `API_SPECIFICATION.md` `POST /conflicts/detect`). |
