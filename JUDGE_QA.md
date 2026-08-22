# JUDGE_QA.md

Concise, technically defensible answers. Every team member should be able to give these without notes.

**Why OR-Tools?**
It's a mature, free, open-source constraint solver with strong Python bindings and a CP-SAT solver purpose-built for exactly this kind of combinatorial assignment problem.

**Why CP-SAT specifically?**
CP-SAT combines constraint programming and SAT/MIP techniques, handles boolean decision variables natively (our `X[c,r,f,t]` model), and gives a provable `INFEASIBLE` result when no solution exists — which is what makes our no-solution handling honest instead of a guess (see `OPTIMIZATION_ENGINE.md`).

**Where is the AI?**
The intelligence is the constraint solver and the recommendation-ranking logic — not a chatbot. "AI" here means real optimization and decision-support, not natural-language generation. See ADR-006 in `DECISION_LOG.md`.

**Why not an LLM?**
An LLM cannot guarantee a hard constraint is never violated, and it can't prove infeasibility. Scheduling correctness is a hard requirement (two classes literally cannot share a room), not a "usually right" requirement — that's a solver problem, not a language problem.

**Why not a simple greedy algorithm?**
A greedy assignment can paint itself into a corner (assign early classes optimally and leave no valid slot for a later one) and has no way to prove a better solution doesn't exist. CP-SAT reasons over the whole feasible space and can prove optimality or infeasibility.

**How are constraints handled?**
Hard constraints are solver constraints (constructed so violating them is literally impossible in any returned solution — see `CONSTRAINTS.md`). Soft constraints are weighted penalty terms in the objective the solver minimizes (`OPTIMIZATION_ENGINE.md` §5).

**What happens if no solution exists?**
The solver returns `INFEASIBLE`, and the API returns a `NO_FEASIBLE_SOLUTION` error with heuristic reasons and suggested relaxations — never a fabricated or partial schedule (FR-30).

**How does dynamic scheduling work?**
On disruption: detect it, compute exactly what's affected, freeze everything else as fixed constraints, and re-solve only the affected slice. See `DYNAMIC_CONFLICT_RESOLUTION.md`.

**How is disruption minimized?**
The recommendation score explicitly penalizes moving additional assignments beyond the directly affected one (`disruption_penalty` term, `RECOMMENDATION_ENGINE.md`), and the localized re-solve architecture makes it structurally impossible to touch frozen assignments.

**How does the system scale?**
Not a design goal for this MVP (see `NON_FUNCTIONAL_REQUIREMENTS.md` §Scalability) — the data model doesn't preclude it, but no load testing was done. Honest answer, not oversold.

**How is the recommendation generated?**
A weighted score over feasibility, disruption penalty, resource efficiency, student impact, and faculty impact, with programmatically generated (not free-text-generated) explanation checklists. See `RECOMMENDATION_ENGINE.md`.

**How is data stored?**
PostgreSQL via SQLAlchemy — normalized relational schema matching the domain's actual relationships. See `DATABASE_DESIGN.md`.

**What happens when a room becomes unavailable?**
Exactly the scripted demo scenario — see `DEMO_SCRIPT.md` and `SEED_DATA_PLAN.md` §3.

**What is the USP?**
Dynamic, localized re-optimization after a resource disruption — recommending and applying a minimally disruptive fix instead of regenerating the whole timetable. ADR-005, `DECISION_LOG.md`.

**What would you build next?**
Authentication/RBAC, calendar integrations, multi-campus support, learned faculty/room preferences over historical terms, and a general-purpose what-if simulation sandbox. Full list: `FUTURE_ROADMAP.md`.
