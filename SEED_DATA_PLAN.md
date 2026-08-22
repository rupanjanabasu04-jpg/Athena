# SEED_DATA_PLAN.md

Owner: Member 6, implemented in `backend/app/database/seed.py`. This dataset is the demo's backbone — it must be complex enough to make the optimization score and disruption recovery *mean something*, and small enough to solve well within the performance budget in `NON_FUNCTIONAL_REQUIREMENTS.md`.

## 1. Volume Targets

| Entity | Count | Notes |
|---|---|---|
| Courses | ~30 | Mix of standard lecture and lab courses. |
| Student Groups | 6 | e.g., CSE-2A, CSE-2B, CSE-3A, CSE-3B, ECE-2A, ECE-3A. |
| Faculty | 10 | Spread across 2–3 departments. |
| Rooms (standard) | 6 | Varying capacity (30–80). |
| Laboratories | 3 | Lab-1, Lab-2, Lab-3 — distinct equipment profiles. |
| Equipment types | 5–6 | e.g., Oscilloscope Set, PC Cluster, 3D Printer, Network Rig, Chem Bench Kit. |
| Time Slots | 25 | 5 days × 5 slots/day (e.g., 9–11, 11–1, 2–4, 4–6, plus one buffer slot). |

## 2. Complexity Requirements

- At least 2 lab-dependent courses must be assigned to **Lab-2 specifically** by the initial full generation, so the scripted disruption (§4) always has real impact to show — this is enforced by seeding those two courses with `required_room_type = LAB` and equipment requirements that only Lab-2 (and possibly Lab-3, to allow a real alternative) satisfies, keeping Lab-1 equipment-incompatible for those specific courses.
- At least one faculty member should be shared across a lecture and a lab course, to demonstrate faculty-availability constraints doing real work.
- Room capacities should be tight enough (some rooms only slightly larger than some groups) that capacity waste is a visible soft-constraint signal (SC-3), even though SC-3 itself is SHOULD-not-MUST for MVP.
- Faculty and room availability data should include a handful of explicit `is_available = false` exceptions (not just "everything is available") so HC-6/HC-7 are exercised, not vacuously true.

## 3. Guaranteed Demo Scenario

**Disruption:** Lab-2 becomes unavailable.

**Pre-seeded guarantee:** exactly 2 classes are assigned to Lab-2 by the initial generation:

| Course | Student Group | Faculty | Why It Needs Lab-2 |
|---|---|---|---|
| CS201 (Data Structures Lab) | CSE-2A | Dr. Meera Rao | Requires "PC Cluster" equipment, present in Lab-2 |
| CS340 (Embedded Systems Lab) | CSE-3B | Dr. Arjun Iyer | Requires "Oscilloscope Set," present in Lab-2 |

**Feasible alternative:** Lab-3 has compatible equipment for at least one of the two (documented as part of seed design so `POST /conflicts/resolve` reliably returns a non-empty, explainable alternative set in the demo — this is a deliberate seed-data guarantee, not left to chance).

## 4. Data Generation Approach

`database/seed.py` is a deterministic, idempotent Python script (fixed random seed if any randomization is used for filler data) that: clears existing rows (dev/demo DB only — never run against a DB with real data, which doesn't exist here anyway), inserts entities in dependency order (StudentGroup → Faculty → Room → Equipment → TimeSlot → Course → CourseRequirement → FacultyAvailability → RoomAvailability), and prints a summary count on completion.

## 5. Realism Notes

Course names, faculty names, and room names are illustrative (Indian academic context, matching the Kolkata-based nature of a typical hackathon team) but entirely synthetic — no real institution's data is used or implied.

## 6. Ownership & Timing

Seed data must be finalized by **Hour 6** (see `36_HOUR_EXECUTION_PLAN.md`) since Member 2 (optimization) and Member 5 (frontend, via `API_CONTRACTS.md` mocks) both depend on knowing its shape early, even before the real database is queryable end-to-end.
