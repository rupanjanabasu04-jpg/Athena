# PRODUCT_REQUIREMENTS.md

Describes Athena from the perspective of the people who would use it, independent of implementation. For implementation-level detail see `FUNCTIONAL_REQUIREMENTS.md`.

## Actors

| Actor | Description | Primary Goals |
|---|---|---|
| **Administrator** | Runs the scheduling process for a term/semester. | Get a valid, high-quality timetable quickly; trust that hard rules are never broken. |
| **Scheduler / Operator** | Handles day-to-day disruptions once the term is running. | When something breaks, understand the blast radius fast and fix it with minimal collateral damage. |
| **Faculty / Resource Manager** | Owns rooms, labs, equipment, or teaching assignments. | See utilization of the resources they're responsible for; trust that changes affecting them are visible and explained. |

## Outcomes (not implementation)

### O-1: Fast, trustworthy timetable generation
As an Administrator, I want to generate a full-term timetable in one action and see proof (a score, zero conflicts, utilization figures) that it's usable, so I don't have to manually verify hundreds of assignments.

### O-2: Immediate disruption awareness
As a Scheduler, I want the system to tell me the instant a resource becomes unavailable which classes, faculty, and students are affected, so I don't have to manually cross-reference the timetable.

### O-3: Minimal-disruption recovery
As a Scheduler, I want the system to propose fixes that touch as little of the existing timetable as possible, so people whose classes were never affected don't get needlessly shuffled.

### O-4: Explainable decisions
As a Scheduler, I want to see *why* a particular alternative was recommended (capacity fit, availability, minimal moves), so I can defend the decision to faculty and students.

### O-5: Confidence before committing
As a Scheduler, I want to review the recommendation and see a before/after comparison before applying it, so I retain control over the final decision (human-in-the-loop, per FR-27/`DYNAMIC_CONFLICT_RESOLUTION.md`).

### O-6: Resource visibility
As a Resource Manager, I want to see utilization of rooms, faculty, and equipment, so I can identify over- or under-used resources.

## Out of Scope for Product (this MVP)

Multi-user permissions, notifications to affected people, and long-term analytics across terms are explicitly not part of this MVP — see `PROJECT_SCOPE.md`.

## Success Criteria (Product Level)

- An Administrator can go from "no timetable" to "optimized timetable with 0 hard-constraint violations" in under 2 minutes of wall-clock solver time on the seed dataset.
- A Scheduler can go from "disruption occurs" to "recommended, explained alternative" in under 10 seconds of wall-clock time on the seed dataset.
- Applying a recommendation never introduces a new hard-constraint violation (validated automatically, see FR-14 and `TESTING_PLAN.md`).
