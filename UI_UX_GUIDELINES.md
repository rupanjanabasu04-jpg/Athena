# UI_UX_GUIDELINES.md

Owner: Member 5 (Frontend Engineer)
Source of Truth for visual design tokens, component rules, layouts, and interaction patterns for Athena.

---

## 1. Design Principles

1. **Operations Control Tower Aesthetic**: Athena is designed as an institutional operations dashboard for university administrators and department heads. It prioritizes clarity, data density, readability, and immediate operational awareness over decorative flourishes.
2. **Deterministic Clarity**: Every metric, score, and recommendation is backed by constraint calculations or solver outputs. Visuals must be transparent, honest, and unambiguous (e.g. clearly distinguishing hard constraint violations from soft penalties).
3. **Restrained, Purposeful Motion**: Animations are utilized solely to convey state changes (e.g., solver computation progress, conflict alert badge pulse, recommendation selection, and before/after schedule diff crossfades). No decorative looping animations or layout-shifting transitions.
4. **Human-in-the-Loop Integrity**: Consequential actions (generating schedules, triggering disruptions, and applying recommendations) require explicit user confirmation.

---

## 2. Color Palette & Semantic Tokens

The visual theme leverages a modern, clean slate palette with high-contrast functional color accents:

### Primary & Neutral
- **Background (App)**: `bg-slate-950` (Dark Canvas) / `bg-slate-900` (Surface Cards) / `bg-slate-800/60` (Elevated Elements)
- **Border / Divider**: `border-slate-800` / `border-slate-700/60`
- **Text Primary**: `text-slate-100` (`#F8FAFC`)
- **Text Secondary**: `text-slate-400` (`#94A3B8`)
- **Text Muted**: `text-slate-500` (`#64748B`)
- **Brand / Accent**: `indigo-500` (`#6366F1`) & `indigo-400` (`#818CF8`)

### Semantic State Colors
- **Success / Optimal (Zero Violations, High Quality)**:
  - Text/Icon: `text-emerald-400` (`#34D399`)
  - Background/Badge: `bg-emerald-500/10`, border `border-emerald-500/30`
- **Warning / Suboptimal / Medium Severity**:
  - Text/Icon: `text-amber-400` (`#FBBF24`)
  - Background/Badge: `bg-amber-500/10`, border `border-amber-500/30`
- **Danger / Conflict / Disruption / High Severity**:
  - Text/Icon: `text-rose-400` (`#FB7185`)
  - Background/Badge: `bg-rose-500/10`, border `border-rose-500/30`
  - High Severity Pulse: `animate-pulse` on critical alerts
- **Information / Recommended Choice**:
  - Text/Icon: `text-sky-400` (`#38BDF8`)
  - Background/Badge: `bg-sky-500/10`, border `border-sky-500/30`

---

## 3. Typography & Hierarchy

- **Font Family**: Modern sans-serif stack (`Inter`, `ui-sans-serif`, `system-ui`, `-apple-system`, `sans-serif`)
- **Page Titles**: `text-2xl font-bold tracking-tight text-slate-100`
- **Section Headers**: `text-lg font-semibold text-slate-200`
- **Card Titles & Metric Labels**: `text-sm font-medium text-slate-400`
- **KPI Large Metrics**: `text-3xl font-extrabold tracking-tight text-slate-100 font-mono`
- **Badges & Tags**: `text-xs font-semibold uppercase tracking-wider`
- **Code & Identifiers**: Monospace font (`font-mono text-xs text-indigo-300`) for course codes (`CS201`), room IDs (`r-02`), and slot identifiers (`t-11`).

---

## 4. Component Standards

### 4.1. Navigation & Layout
- **Sidebar**: Fixed 64px (icon only) to 240px (expanded) navigation bar with Lucide icons, displaying current active route, version, and quick status.
- **Top Navbar**: Displays institutional branding ("Athena — Scheduling Control Tower"), active schedule indicator, backend connectivity badge (Live vs. Demo Mock Mode), and quick action trigger.

### 4.2. Metric Cards (`DashboardCard`)
- Displays primary metric value, unit, icon, subtitle, and delta/trend indicator.
- Subtle hover state (`hover:border-slate-700 transition-colors`).

### 4.3. Timetable Grid (`TimetableGrid` & `ScheduleCard`)
- 5-Day columnar layout (Monday–Friday) against discrete time slot rows (e.g. 09:00 to 17:00).
- `ScheduleCard` displays:
  - Course Code & Name
  - Faculty Name
  - Room / Lab identifier with type badge (`STANDARD` vs `LAB`)
  - Student Group badge
  - Visual status: Normal (Indigo border), Disrupted/Affected (Rose highlight & warning icon), Relocated (Emerald border with badge).

### 4.4. Severity Badges
- `HIGH`: Rose badge with warning icon and optional subtle pulse.
- `MEDIUM`: Amber badge.
- `LOW`: Slate/Sky badge.

### 4.5. Recommendations & Alternatives (`AlternativeCard` & `RecommendationCard`)
- Clear ranking position badge (`#1 Recommended`, `#2`, `#3`).
- Prominent `is_recommended` indicator card with highlighted border (`border-emerald-500/50 bg-emerald-950/20`).
- Programmatic explainability checklist:
  - Green checkmark (`✓`) for satisfied conditions (e.g., "Faculty available", "Room capacity sufficient").
  - Clear disruption penalty score / move count (e.g. "Only 1 class moved").

### 4.6. Before / After Comparison (`BeforeAfterComparison`)
- Split comparison or tabbed toggle view contrasting:
  - **Before Disruption**: Active schedule baseline.
  - **Impacted State**: Disrupted assignments highlighted in red.
  - **Resolved State**: Preserved assignments (grayed/clean) vs. relocated assignments (highlighted in emerald).
- Tally bar: "148 assignments preserved (98.7%) • 2 assignments relocated • 0 hard violations".

### 4.7. Solver Progress Indicator (`OptimizationProgress`)
- Displayed during `POST /schedule/generate` and `POST /conflicts/resolve`.
- Shows animated spinner / step pipeline, elapsed time counter in milliseconds/seconds, and solver stage:
  1. Compiling institutional constraints
  2. Running CP-SAT solver
  3. Evaluating soft constraint objectives
  4. Validating hard constraints

### 4.8. Three-State Pattern
Every data-fetching component enforces:
1. **Loading State**: Skeleton card placeholders or `OptimizationProgress` (never a blank screen).
2. **Error State**: `ErrorState` banner rendering the domain error code (`NO_FEASIBLE_SOLUTION`, `RESOURCE_UNAVAILABLE`) and bulleted `reasons[]`.
3. **Empty State**: `EmptyState` component with an icon, explanatory description, and primary CTA ("Generate Optimal Schedule").

---

## 5. Responsive Behavior

- **Desktop (≥ 1280px)**: Primary target for demo presentation. Full sidebar, multi-column dashboard, 5-day timetable grid side-by-side with filter controls.
- **Laptop / Tablet (768px – 1279px)**: Sidebar collapses to icon mode, timetable grid enables smooth horizontal scrolling (`overflow-x-auto`), metric cards wrap to 2x2 grid.
- **Mobile (< 768px)**: Single-column stacked cards, day-by-day tab switcher for timetable grid.
