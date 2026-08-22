# FRONTEND_PLAN.md

Owner: Member 5 (Frontend Engineer). Visual rules live in `UI_UX_GUIDELINES.md`; this document covers structure, state, and integration.

## 1. Pages (React Router routes)

| Route | Page Component | Purpose |
|---|---|---|
| `/` | `Dashboard` | Schedule quality, hard conflicts, utilization summary, active disruptions, recent activity. |
| `/timetable` | `Timetable` | Day/time grid of the active schedule. |
| `/resources` | `Resources` | Room/faculty/equipment utilization and availability. |
| `/conflicts` | `Conflicts` | Disruption list, severity, affected entities, entry point into resolution. |
| `/analytics` | `Analytics` | Charts: utilization, quality trend, constraint stats, before/after. |
| `/conflicts/:disruptionId/resolve` | `Resolution` (view, not a separate top-level nav item) | Impact, alternatives, scores, reasons, apply, before/after. |

## 2. Component Inventory

| Component | Used In | Notes |
|---|---|---|
| `Navbar` | global layout | Top bar — product name, environment badge. |
| `Sidebar` | global layout | Route navigation with Lucide icons. |
| `DashboardCard` | Dashboard | Generic metric card (score, conflicts, utilization). |
| `TimetableGrid` | Timetable | Day/time grid; renders `ScheduleCard` per assignment. |
| `ScheduleCard` | Timetable | Single assignment — course, faculty, room, group, type, conflict indicator. |
| `ResourceCard` | Resources | Utilization bar + label per room/faculty/equipment. |
| `ConflictCard` | Conflicts | Severity badge, disruption summary, affected counts, "Resolve" CTA. |
| `ImpactPanel` | Resolution | Affected classes/faculty/groups/equipment, grouped. |
| `AlternativeCard` | Resolution | One ranked alternative — score, reasons checklist, "recommended" highlight. |
| `RecommendationCard` | Resolution | Wraps the top `AlternativeCard` with the Apply CTA. |
| `OptimizationProgress` | Dashboard (during generate), Resolution (during resolve) | Solver-running state with elapsed time. |
| `BeforeAfterComparison` | Resolution, Analytics | Side-by-side or toggle diff of schedule state. |
| `EmptyState` | all list views | No data yet (e.g., no schedule generated). |
| `ErrorState` | all data views | Failed fetch / domain error rendering (`NO_FEASIBLE_SOLUTION`, etc.). |

## 3. State Management

- **Server state**: TanStack Query exclusively — no separate global store for data that originates from the API. Query keys mirror endpoints: `['courses']`, `['schedule']`, `['resources']`, `['conflicts', disruptionId]`, `['analytics']`.
- **Local/UI state**: React `useState`/`useReducer` per component (e.g., which alternative is expanded, active tab).
- **No Redux/Zustand** — not needed at this scope; would add setup overhead without payoff in 36 hours.

## 4. Hooks (`src/hooks/`)

| Hook | Wraps |
|---|---|
| `useSchedule` | `GET /schedule`, `POST /schedule/generate` (mutation) |
| `useConflicts` | `POST /conflicts/detect`, `/analyze`, `/resolve`, `/{id}/apply` |
| `useResources` | `GET /resources` |
| `useAnalytics` | `GET /analytics` |

Each hook returns TanStack Query's standard `{ data, isLoading, isError, error }` plus any mutation functions, so pages don't call `services/api.ts` directly.

## 5. API Integration (`src/services/api.ts`)

Single Axios instance with `baseURL = import.meta.env.VITE_API_BASE_URL`, a response interceptor that unwraps the standard error envelope (`API_CONTRACTS.md`) into a typed `ApiError`, and one exported function per endpoint in `API_SPECIFICATION.md`. This is the **only** file that knows the literal endpoint URLs — hooks and components never hardcode a path.

## 6. Data Fetching / Loading / Error States

Every page follows the same three-state pattern, backed by `EmptyState`/`ErrorState`/skeleton loaders:

1. `isLoading` → skeleton card grid (not a spinner-only screen) or, for the solver, `OptimizationProgress`.
2. `isError` → `ErrorState` rendering the domain error message (e.g., `NO_FEASIBLE_SOLUTION` with its `reasons`), never a raw stack trace.
3. Success with empty data → `EmptyState` with a clear call to action ("Generate a schedule to get started").

## 7. UX Flows

- **Generate flow**: Dashboard → click Generate → `OptimizationProgress` → success toast + auto-navigate prompt to Timetable, or `ErrorState` inline.
- **Disruption flow**: Conflicts → trigger disruption → `ConflictCard` appears → click into Resolution view → Analyze Impact → Generate Alternatives → review `AlternativeCard`s → Apply → `BeforeAfterComparison`.
- Both flows require an explicit click at every consequential step (no auto-advance) — matches `NON_FUNCTIONAL_REQUIREMENTS.md` Usability.

## 8. Animation Strategy (Framer Motion)

Used only where it communicates a state transition, per `TECH_STACK.md`:

- Card entrance on data load (subtle fade/slide, ~150–200ms).
- `OptimizationProgress` — animated progress indicator while the solver runs.
- `BeforeAfterComparison` — crossfade or slide between before/after states.
- Severity badge pulse for `HIGH` severity conflicts only.

No animation on static content, no page-transition animation that would slow down judge navigation.

## 9. Responsive Design

Primary target is desktop/laptop (demo environment + judge review), but the layout must not break at tablet width (sidebar collapses to icon-only, `TimetableGrid` becomes horizontally scrollable). Full mobile optimization is not a goal for this MVP.

## 10. Frontend Component Testing

Where practical (per `TESTING_PLAN.md` #18): `ConflictCard` severity rendering, `AlternativeCard` recommended-highlight logic, `TimetableGrid` conflict-indicator rendering, and the `EmptyState`/`ErrorState` fallback paths for each page.
