# PROJECT_SCOPE.md

Authoritative for MVP boundaries alongside `MVP_SCOPE.md` (which is the strict build checklist). This document explains *why* the line is drawn where it is.

## IN SCOPE

- Single-institution, single-campus scheduling.
- Courses, faculty, rooms, labs, equipment, student groups, time slots as first-class entities.
- CP-SAT-based full timetable generation with hard constraints enforced and soft constraints optimized.
- Schedule quality score.
- One scripted disruption type for the demo (resource-unavailable, e.g., a lab going offline), generalized enough to support other "resource unavailable" cases (room or faculty) through the same code path.
- Impact analysis (affected classes/faculty/student groups/equipment).
- Alternative generation via localized re-optimization (not full regeneration).
- Alternative ranking and explainable recommendation.
- Human-approved apply step with before/after comparison.
- Dashboard, Timetable, Resources, Conflicts, Analytics, Recommendation/Resolution frontend views.
- REST API with OpenAPI/Swagger docs.
- Seed dataset sized for a convincing but solvable demo (~30 courses).
- Basic deployment to Vercel/Render/hosted Postgres.

## OUT OF SCOPE

- Authentication, authorization, multi-user roles/RBAC.
- Multi-campus or multi-institution scheduling.
- Calendar system integrations (Google Calendar, Outlook, etc.).
- Notifications (email/SMS/push).
- Mobile application.
- Historical optimization / learning from past terms.
- Advanced demand forecasting.
- Automated data import from external SIS/ERP systems.
- Multi-objective solver auto-tuning / hyperparameter search.
- A general-purpose "what-if" simulation sandbox (only the scripted demo disruption is guaranteed to work end-to-end).
- Real-time multi-user collaborative editing of the timetable.

## MVP

See `MVP_SCOPE.md` for the exact feature checklist mapped to team members and hours.

## OPTIONAL (build only if ahead of schedule)

- A second disruption type (e.g., faculty-unavailable) exercised through the same pipeline.
- Faculty preferred-slot soft constraint.
- CSV export of the timetable.
- Dark mode.

## FUTURE

See `FUTURE_ROADMAP.md`.

## Scope Change Process

Any addition to IN SCOPE during the 36 hours requires: (1) it does not touch the critical path in `DEPENDENCY_GRAPH.md`, (2) the Team Lead approves, (3) it's logged in `DECISION_LOG.md`. Default answer to new ideas during the hackathon is **no** — write it into `FUTURE_ROADMAP.md` instead.
