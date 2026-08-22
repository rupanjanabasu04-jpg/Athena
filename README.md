# Athena — Smart Institutional Resource Scheduling & Dynamic Conflict Resolution Platform

> **One-line pitch:** Athena builds a conflict-free institutional timetable with Google OR-Tools CP-SAT, and when a resource disruption hits, it analyzes the blast radius and recommends the least-disruptive fix — in seconds, not a re-run of the entire schedule.

## Problem

Institutional timetabling (courses, faculty, rooms, labs, equipment, student groups) is a hard combinatorial problem. Manually built timetables are slow to produce and brittle: when a single resource becomes unavailable (a lab floods, a faculty member is out), administrators typically either patch it by hand or regenerate the entire timetable — both are slow, error-prone, and disruptive to everyone *not* affected by the original problem.

## Solution

Athena is a constraint-optimization scheduling engine (not an LLM wrapper) that:

1. **Generates** a conflict-free timetable using OR-Tools CP-SAT against hard institutional constraints, optimizing soft preferences.
2. **Detects** disruptions (e.g., a lab going offline) and performs **impact analysis** — precisely which classes, faculty, and student groups are affected.
3. **Freezes unaffected assignments** and performs **localized re-optimization** — only the affected slice of the schedule is touched.
4. **Ranks alternatives** with an explainable score and **recommends** the least-disruptive option.
5. **Applies** the fix and shows a before/after comparison, preserving everything that didn't need to change.

This localized dynamic re-optimization is the project's primary differentiator (USP) — see `DECISION_LOG.md` ADR-005.

## Key Features (MVP)

- One-click optimized timetable generation with a live optimization score and zero hard-constraint violations.
- Resource utilization dashboard (rooms, faculty, equipment).
- Disruption simulation (e.g., "Lab-2 Unavailable").
- Impact analysis (affected classes / faculty / student groups / equipment).
- Alternative generation, ranking, and explainable recommendation.
- One-click apply with before/after timetable comparison.

See `MVP_SCOPE.md` for the strict in/out line and `FUTURE_ROADMAP.md` for what's deliberately deferred.

## Architecture Summary

```
React (Vite + TS + Tailwind + shadcn/ui) → REST → FastAPI → {Scheduling Engine (OR-Tools CP-SAT), Conflict Engine, PostgreSQL} → Recommendation Engine → Updated Schedule
```

Full detail: `SYSTEM_ARCHITECTURE.md`.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, Lucide React, React Router, TanStack Query, Axios |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Optimization | Google OR-Tools CP-SAT |
| Database | PostgreSQL |
| Testing | pytest, HTTP/API tests, frontend component tests |
| Deployment | Vercel (frontend), Render (backend), hosted PostgreSQL |

Rationale for every choice: `TECH_STACK.md`.

## Demo Flow (5 minutes)

Dashboard → Generate Optimal Schedule → Timetable → Trigger "Lab-2 Unavailable" → Analyze Impact → Generate Alternatives → Rank → Recommend → Apply → Before/After.

Full script: `DEMO_SCRIPT.md`.

## Team

Six roles: Architect/Lead, Scheduling & Optimization Engineer, Dynamic Conflict Resolution Engineer, Backend Engineer, Frontend Engineer, Database/QA/DevOps Engineer. Full breakdown: `TEAM_ROLES.md`.

## Setup Overview

Local development requires Python 3.11+, Node 18+, and PostgreSQL 14+. Full step-by-step: `ENVIRONMENT_SETUP.md`.

```bash
# Backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend
cd frontend && npm install && npm run dev
```

## Documentation Map

This repository is documentation-first. `PROJECT_MASTER_PLAN.md` is the overall source of truth; see its "Document Index" section for how every other file relates. Start there if you're new to the project.
