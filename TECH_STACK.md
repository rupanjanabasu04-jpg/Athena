# TECH_STACK.md

Every technology below is chosen for a specific reason relevant to a 36-hour build. Nothing here is decorative.

## Frontend

| Technology | Purpose |
|---|---|
| **React** | Component model matches the dashboard's structure (Timetable, Resources, Conflicts, Analytics as independent, composable views); huge ecosystem for a time-boxed build. |
| **TypeScript** | Shared types (`types/index.ts`) mirror backend Pydantic schemas so a contract mismatch is a compile error, not a runtime bug discovered during the demo. |
| **Vite** | Near-instant dev server start and HMR — matters when six people are iterating in parallel under time pressure. |
| **Tailwind CSS** | Utility classes let one frontend engineer produce a consistent, professional look fast without hand-rolling a design system. |
| **shadcn/ui** | Accessible, unstyled-but-themeable component primitives (dialogs, cards, tables) — avoids reinventing basic interaction patterns while keeping full visual control (see `UI_UX_GUIDELINES.md`). |
| **Framer Motion** | Used *only* where animation communicates state change meaningfully (solver progress, before/after transitions) — not decorative. |
| **Recharts** | Utilization and analytics charts (bar/line/radial) with a React-native API, no D3 boilerplate needed for the MVP's chart set. |
| **Lucide React** | Consistent icon set for status indicators, severity badges, and navigation. |
| **React Router** | Client-side routing across the six pages without a full page reload. |
| **TanStack Query** | Caching, loading/error state, and refetching for all server data — replaces a lot of hand-written state management. |
| **Axios** | HTTP client with interceptors for consistent error shape handling across the app. |

**Note:** the frontend is explicitly *not* "just TypeScript" — TypeScript is the language; React/Vite/Tailwind/shadcn/Framer Motion/Recharts/Lucide/TanStack Query/Axios are the visible, load-bearing ecosystem (see `PROJECT_MASTER_PLAN.md` and hackathon brief constraint).

## Backend

| Technology | Purpose |
|---|---|
| **Python** | Required for OR-Tools' most mature bindings and fastest team iteration speed for constraint modeling. |
| **FastAPI** | Async-capable, automatic OpenAPI/Swagger generation (judge-inspectable API docs for free), first-class Pydantic integration. |
| **Pydantic** | Request/response validation and the single source of truth for API-level types, shared conceptually with `API_CONTRACTS.md`. |
| **SQLAlchemy** | ORM over PostgreSQL; parameterized queries by default (see `SECURITY.md`); mature migration story if needed. |
| **OR-Tools CP-SAT** | See `OPTIMIZATION_ENGINE.md` and `JUDGE_QA.md` — a real constraint solver, not a heuristic or an LLM, chosen because scheduling is fundamentally a constraint-satisfaction/optimization problem with hard correctness requirements (zero tolerance for double-booking). |

## Database

| Technology | Purpose |
|---|---|
| **PostgreSQL** | Relational integrity (foreign keys, uniqueness constraints) matches the relational nature of the domain (courses ↔ faculty ↔ rooms ↔ slots); widely supported by hosted free/low-cost tiers suitable for Render deployment. |

## Testing

| Technology | Purpose |
|---|---|
| **pytest** | Backend unit/integration tests, parametrized easily for the constraint-violation test matrix in `TESTING_PLAN.md`. |
| **HTTP/API testing** (FastAPI `TestClient` / `httpx`) | Verifies the actual REST contract, not just internal functions. |
| **Frontend component testing** | Applied where practical (critical interactions only — see `TESTING_PLAN.md` #18), not exhaustive coverage, given the time budget. |

## Version Control & Deployment

| Technology | Purpose |
|---|---|
| **Git / GitHub** | Standard collaboration; branch strategy in `GIT_WORKFLOW.md`. |
| **Vercel** (frontend) | Zero-config Vite/React deploys, fast preview URLs per PR. |
| **Render** (backend) | Simple FastAPI + PostgreSQL hosting with free/low-cost tiers suitable for a hackathon. |
| **Hosted PostgreSQL** | Managed, no team member has to run and babysit a database server during the event. |

## Explicitly Rejected (and why)

| Alternative | Why not |
|---|---|
| Greedy / rule-based heuristic scheduler | Cannot guarantee zero hard-constraint violations or global optimality; see `JUDGE_QA.md`. |
| LLM-based scheduling | Non-deterministic, cannot guarantee constraint satisfaction, no formal optimality guarantee — see ADR-006 in `DECISION_LOG.md`. |
| NoSQL database | Domain is strongly relational (many-to-many between courses/faculty/rooms/slots); PostgreSQL is the natural fit. |
| Full authentication system | Out of scope for a 36-hour MVP demo — see `SECURITY.md` and `PROJECT_SCOPE.md`. |
