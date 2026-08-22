# DYNAMIC_CONFLICT_RESOLUTION.md

This is the project's **primary differentiator** (ADR-005, `DECISION_LOG.md`). Read alongside `IMPACT_ANALYSIS.md` and `RECOMMENDATION_ENGINE.md`, which detail two stages of this pipeline in depth.

## 1. Why Not Full Regeneration?

Re-running full timetable generation after every disruption is simple but destructive: it can reshuffle hundreds of assignments that had nothing to do with the disruption, breaking trust and creating unnecessary churn for faculty and students who were never affected. The explicit requirement is: **the system must NOT blindly regenerate the entire timetable when possible.** Instead, unaffected assignments are frozen and only the affected slice is re-solved.

## 2. Complete Pipeline

```
DISRUPTION
    ↓
Detection                              → POST /conflicts/detect
    ↓
Impact Analysis                        → POST /conflicts/analyze   (see IMPACT_ANALYSIS.md)
    ↓
Affected Assignment Identification     → part of Impact Analysis
    ↓
Freeze Unaffected Assignments          → internal: Assignment.frozen = true for everything else
    ↓
Generate Feasible Alternatives         → POST /conflicts/resolve   (see RECOMMENDATION_ENGINE.md)
    ↓
Localized Re-optimization              → CP-SAT re-solve, restricted variable set
    ↓
Alternative Evaluation                 → scoring, see RECOMMENDATION_ENGINE.md
    ↓
Ranking                                → sort by score
    ↓
Recommendation                         → top alternative flagged is_recommended
    ↓
Human Approval                         → frontend Resolution view, explicit user action
    ↓
Apply Change                           → POST /conflicts/{id}/apply
    ↓
Updated Schedule                       → GET /schedule reflects new state
```

## 3. Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User (Scheduler)
    participant FE as React UI
    participant API as FastAPI
    participant IA as impact_analyzer.py
    participant CR as conflict_resolver.py
    participant OPT as CP-SAT Solver
    participant DB as PostgreSQL

    U->>FE: Trigger "Lab-2 Unavailable"
    FE->>API: POST /conflicts/detect {resource_type: ROOM, resource_id: r-02}
    API->>DB: find assignments using r-02 in ACTIVE schedule
    API-->>FE: Disruption + Conflicts (affected assignment IDs)
    FE-->>U: "DISRUPTION DETECTED — X classes affected"

    U->>FE: Click "Analyze Impact"
    FE->>API: POST /conflicts/analyze {disruption_id}
    API->>IA: analyze(disruption_id)
    IA->>DB: resolve affected classes/faculty/groups/equipment
    IA-->>API: ImpactAnalysis
    API-->>FE: ImpactAnalysis
    FE-->>U: Impact panel (affected entities)

    U->>FE: Click "Generate Alternatives"
    FE->>API: POST /conflicts/resolve {disruption_id}
    API->>CR: resolve(disruption_id)
    CR->>DB: freeze unaffected assignments
    CR->>OPT: re-solve restricted model (affected sessions only)
    OPT-->>CR: candidate assignments
    CR->>CR: score + rank (alternative_ranker.py)
    CR-->>API: Recommendation[] (ranked, top flagged)
    API-->>FE: Recommendation[]
    FE-->>U: Ranked alternatives with explanation

    U->>FE: Click "Apply Recommendation"
    FE->>API: POST /conflicts/{id}/apply
    API->>DB: write new Assignment rows for affected sessions, keep frozen ones unchanged
    API->>DB: mark Disruption.status = APPLIED, Recommendation.applied = true
    API-->>FE: updated ScheduleResponse (moved_assignments, preserved_assignments, hard_violations: 0)
    FE-->>U: Before/after timetable comparison
```

## 4. Freezing Unaffected Assignments

"Freezing" means: every `Assignment` not touched by the disruption is injected into the re-optimization model as a fixed constraint (`X[c,r,f,t] = 1`), not left as a free variable. This is what guarantees FR-29 (preserve unaffected assignments) — it is a modeling technique, not just a promise. Practically, `conflict_resolver.py` builds a **much smaller** CP-SAT model than full generation: only the sessions belonging to affected assignments are free variables; everything else is a constant.

## 5. Human Approval Step

The system never auto-applies a recommendation. `POST /conflicts/resolve` only *proposes*; `POST /conflicts/{id}/apply` is a distinct, explicit action the user must trigger (FR-27, product outcome O-5 in `PRODUCT_REQUIREMENTS.md`). This is a deliberate design choice, not a missing feature — see ADR entry in `DECISION_LOG.md` if this changes post-hackathon.

## 6. Handling No Feasible Alternative

If localized re-optimization cannot find any feasible alternative for a specific affected assignment (e.g., truly no compatible room/time exists), that assignment is reported with an empty `recommendations` list and a `reasons` explanation (see `API_SPECIFICATION.md` `POST /conflicts/resolve`), while other affected assignments still get their alternatives. The whole request only fails as `NO_FEASIBLE_SOLUTION` if **none** of the affected assignments have any alternative.

## 7. Relationship to Other Documents

- **What counts as "affected"** → `IMPACT_ANALYSIS.md`.
- **How alternatives are scored** → `RECOMMENDATION_ENGINE.md`.
- **The underlying solver mechanics** → `OPTIMIZATION_ENGINE.md` §10.
- **The exact API contracts used at each step** → `API_SPECIFICATION.md`.
