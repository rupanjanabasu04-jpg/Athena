# DEMO_SCRIPT.md

Total runtime target: **5 minutes**. Presenter: Member 1 (Team Lead) drives the click-through; any member can narrate. Rehearse against the **deployed** URLs per `DEPLOYMENT_PLAN.md` §9, not localhost.

## User Journey

```mermaid
journey
    title Judge-Facing Demo Journey
    section Generate
      Open dashboard: 5: Judge
      Generate schedule: 5: Judge
      See score and zero conflicts: 5: Judge
    section Disrupt
      Open timetable: 4: Judge
      Trigger Lab-2 unavailable: 5: Judge
      See disruption detected: 5: Judge
    section Resolve
      Analyze impact: 5: Judge
      Generate alternatives: 5: Judge
      See ranked, explained recommendation: 5: Judge
    section Apply
      Apply recommendation: 5: Judge
      See before after comparison: 5: Judge
```

## Script

### STEP 1 — Open Dashboard (0:00–0:20)
**Click:** Navigate to `/` (Dashboard).
**Say:** "This is Athena — an institutional scheduling platform. It's not a spreadsheet and it's not an LLM wrapper — the core is a real constraint solver, Google OR-Tools CP-SAT."
**Show:** Empty/initial dashboard state.

### STEP 2 — Show Existing Resources (0:20–0:45)
**Click:** Navigate to `/resources`.
**Say:** "Here's the institution: ~30 courses, 10 faculty, 6 rooms, 3 labs, and shared equipment — all with real availability and capacity constraints."
**Show:** Resource cards.

### STEP 3 — Generate Optimal Schedule (0:45–1:15)
**Click:** Back to `/`, click **"Generate Optimal Schedule."**
**Say:** "One click runs the solver against every hard constraint — no double-booked faculty, no double-booked rooms, no capacity violations."
**Show:** `OptimizationProgress` animating.
**Expected output:** Solver completes in a few seconds.

### STEP 4 — Show Solver Progress / Result (1:15–1:30)
**Show:** Completion state, transition to results.

### STEP 5 — Show Score, Zero Conflicts, Utilization (1:30–1:50)
**Say:** "Quality score, zero hard-constraint violations, and resource utilization — all computed, not eyeballed."
**Show:** Dashboard metrics update live.

### STEP 6 — Open Timetable (1:50–2:10)
**Click:** Navigate to `/timetable`.
**Say:** "Here's the actual grid — every class has a room, faculty, and student group, with zero conflict indicators."
**Show:** `TimetableGrid`.

### STEP 7 — Trigger Disruption (2:10–2:30)
**Click:** "Lab-2 Unavailable" button (Conflicts view or Timetable action).
**Say:** "Now the real-world scenario: Lab-2 just went offline — a flood, a broken projector, doesn't matter why."

### STEP 8 — Show Disruption Detected (2:30–2:50)
**Show:** "DISRUPTION DETECTED — Affected classes: 2, Affected students: [N], Affected faculty: 2."
**Say:** "The system doesn't touch anything else yet — it first tells us exactly what broke."

### STEP 9 — Click "Analyze Impact" (2:50–3:00)
**Click:** "Analyze Impact."

### STEP 10 — Show Impact (3:00–3:15)
**Show:** `ImpactPanel` — affected classes, faculty, student groups, equipment.
**Say:** "This is precise, not a guess — it's a graph traversal over the current schedule, not a full re-scan."

### STEP 11 — Click "Generate Alternatives" (3:15–3:25)
**Click:** "Generate Alternatives."

### STEP 12 — Show 2–3 Alternatives (3:25–3:45)
**Show:** `AlternativeCard`s with scores.
**Say:** "This is localized re-optimization — we only re-solve the affected slice, we don't regenerate the whole timetable."

### STEP 13 — Rank Them (3:45–3:55)
**Show:** Alternatives sorted by score, top one visually distinguished.

### STEP 14 — Show Recommended Option with Explanation (3:55–4:15)
**Say:** "And it's explainable — faculty available, room capacity sufficient, equipment available, no student conflict, only one class actually moves."
**Show:** Reasons checklist on the recommended card.

### STEP 15 — Click "Apply Recommendation" (4:15–4:25)
**Click:** "Apply Recommendation."

### STEP 16 — Show Before/After Timetable (4:25–4:45)
**Show:** `BeforeAfterComparison`.
**Say:** "Here's the proof — everything that wasn't affected is untouched, and the two affected classes moved to a feasible, minimally disruptive alternative."

### STEP 17 — Closing Emphasis (4:45–5:00)
**Say:** "Unaffected classes preserved. Conflict count still zero. Constraints still satisfied. That's the differentiator — dynamic, localized re-optimization, not a full regeneration."

## Fallback Plan

| Failure Mode | Fallback |
|---|---|
| Live deployed solver is slow/unresponsive during judging | Switch to a pre-recorded 90-second screen capture of Steps 3–16, narrated live. |
| Frontend fails to load | Fall back to Swagger UI (`/docs`) and walk through `POST /schedule/generate` → `POST /conflicts/detect` → `/analyze` → `/resolve` → `/{id}/apply` directly, narrating what the UI would show. |
| No feasible alternative found for the seeded disruption (should not happen — seed data guarantees one, see `SEED_DATA_PLAN.md` §3) | Have a second, pre-tested disruption (a different room) ready as backup. |
| Demo database has drifted from the seed state after rehearsals | Re-run `database/seed.py` against production at least 15 minutes before judging (see `DEPLOYMENT_PLAN.md` §8). |
