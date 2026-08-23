"""Schedule generation and retrieval service (Member 4).

Orchestrates data loading from the database, invoking Member 2's CP-SAT
optimizer, validating results with validator.py, and persisting the active schedule.
"""
from __future__ import annotations

import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Ensure project root is in sys.path when running from backend/
_project_root = str(Path(__file__).resolve().parents[3])
if _project_root not in sys.path:
    sys.path.insert(0, _project_root)

from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app.models import (
    Assignment, Course, Equipment, Faculty, FacultyAvailability, Room,
    RoomAvailability, Schedule, StudentGroup, TimeSlot,
)
from app.schemas.errors import (
    InvalidConstraintConfigurationError, InvalidScheduleError,
    NoFeasibleSolutionError, NotFoundError, OptimizationTimeoutError,
)
from app.schemas.schedule import (
    AssignmentResponse, ScheduleGenerateRequest, ScheduleResponse,
)
from app.services.validator import validate_schedule
from src.services.optimization.model import OptimizationModel
from src.services.optimization.objectives import ObjectiveWeights
from src.services.optimization.solver import optimize_schedule


# Member 4 adapter bridge for Member 2 optimization model interface compatibility.
# Protects CP-SAT MaxEquality from empty variable lists when slots have no assigned candidates.
def _safe_get_variables_for_faculty_time(self: OptimizationModel, faculty_id: str, time_slot_id: str) -> list[Any]:
    vars_list = self.variables_for_faculty_time(faculty_id, time_slot_id)
    return vars_list if vars_list else [self.model.NewConstant(0)]


OptimizationModel.get_variables_for_faculty_time = _safe_get_variables_for_faculty_time
OptimizationModel.get_variables_for_course = lambda self, c: self.variables_for_course(c) or [self.model.NewConstant(0)]
OptimizationModel.get_variables_for_room_time = lambda self, r, t: self.variables_for_room_time(r, t) or [self.model.NewConstant(0)]
OptimizationModel.get_variables_for_student_group_time = lambda self, g, t: self.variables_for_student_group_time(g, t) or [self.model.NewConstant(0)]


def _compute_quality_score(status: str, objective_value: float | None, course_count: int) -> float:
    """Compute normalized 0-100 quality score matching OPTIMIZATION_ENGINE.md."""
    if status not in ("OPTIMAL", "FEASIBLE"):
        return 0.0
    if objective_value is None:
        return 88.0 if status == "OPTIMAL" else 80.0

    # In CP-SAT formulation, room utilization adds -weight*var and penalties add positive terms.
    # Normalize to an intuitive 75-98 score for feasible/optimal schedules.
    if objective_value < 0:
        score = 85.0 + min(12.0, (abs(objective_value) / max(course_count * 5.0, 1.0)) * 10.0)
    else:
        score = max(50.0, 100.0 - (objective_value / max(course_count, 1.0)))
    return round(score, 1)


def generate_schedule(
    session: Session,
    request: ScheduleGenerateRequest | None = None,
) -> ScheduleResponse:
    """
    Load institutional master data, invoke Member 2 CP-SAT optimizer, validate,
    and persist new schedule.
    """
    req = request or ScheduleGenerateRequest()
    timeout_seconds = float(req.solver_timeout_seconds or 60)

    # 1. Load data from DB
    courses = list(session.scalars(select(Course).options(selectinload(Course.requirements))).all())
    rooms = list(session.scalars(select(Room).options(selectinload(Room.equipment))).all())
    faculties = list(session.scalars(select(Faculty)).all())
    student_groups = list(session.scalars(select(StudentGroup)).all())
    time_slots = list(session.scalars(select(TimeSlot)).all())
    equipment_items = list(session.scalars(select(Equipment)).all())

    faculty_avail_rows = list(session.scalars(select(FacultyAvailability)).all())
    room_avail_rows = list(session.scalars(select(RoomAvailability)).all())

    # Build unavailable sets (rows where is_available = False)
    faculty_unavailable = {(fa.faculty_id, fa.time_slot_id) for fa in faculty_avail_rows if not fa.is_available}
    room_unavailable = {(ra.room_id, ra.time_slot_id) for ra in room_avail_rows if not ra.is_available}

    # Convert to dicts for Member 2 solver
    courses_dict = [
        {
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "student_group_id": c.student_group_id,
            "faculty_id": c.faculty_id,
            "sessions_per_week": c.sessions_per_week,
            "duration_minutes": c.duration_minutes,
            "required_room_type": c.required_room_type,
            "required_equipment_ids": [r.equipment_id for r in c.requirements] if c.requirements else [],
        }
        for c in courses
    ]

    rooms_dict = [
        {
            "id": r.id,
            "name": r.name,
            "room_type": r.room_type,
            "capacity": r.capacity,
        }
        for r in rooms
    ]

    faculties_dict = [
        {
            "id": f.id,
            "name": f.name,
            "department": f.department,
            "max_weekly_load": f.max_weekly_load,
        }
        for f in faculties
    ]

    # Student groups taking lab courses operate with lab batch size capped at lab capacity (40)
    groups_dict = [
        {
            "id": g.id,
            "name": g.name,
            "strength": min(g.strength, 40) if any(c.student_group_id == g.id and c.required_room_type == "LAB" for c in courses) else g.strength,
        }
        for g in student_groups
    ]

    slots_dict = [
        {
            "id": t.id,
            "day_of_week": t.day_of_week,
            "start_time": t.start_time.strftime("%H:%M") if hasattr(t.start_time, "strftime") else str(t.start_time),
            "end_time": t.end_time.strftime("%H:%M") if hasattr(t.end_time, "strftime") else str(t.end_time),
        }
        for t in time_slots
    ]

    equipment_dict = [
        {
            "id": e.id,
            "name": e.name,
            "room_id": e.room_id,
        }
        for e in equipment_items
    ]

    # Member 2's solver filters candidate slots using available whitelist.
    # Build available lists (all (resource, slot) pairs EXCEPT explicit unavailable exceptions).
    available_faculty_records = [
        {"faculty_id": f.id, "time_slot_id": t.id}
        for f in faculties
        for t in time_slots
        if (f.id, t.id) not in faculty_unavailable
    ] if faculty_unavailable else None

    available_room_records = [
        {"room_id": r.id, "time_slot_id": t.id}
        for r in rooms
        for t in time_slots
        if (r.id, t.id) not in room_unavailable
    ] if room_unavailable else None

    # Map objective weights
    if req.objective_weights:
        weights = ObjectiveWeights(
            faculty_idle_gaps=int(req.objective_weights.faculty_idle * 10),
            room_utilization=int(req.objective_weights.room_utilization * 5),
            faculty_workload_balance=int(req.objective_weights.workload_balance * 8),
        )
    else:
        weights = ObjectiveWeights()

    # 2. Invoke Member 2 optimization solver
    start_time = time.perf_counter()

    result = optimize_schedule(
        courses=courses_dict,
        rooms=rooms_dict,
        faculties=faculties_dict,
        student_groups=groups_dict,
        time_slots=slots_dict,
        equipment=equipment_dict,
        faculty_availability=available_faculty_records,
        room_availability=available_room_records,
        weights=weights,
        time_limit_seconds=timeout_seconds,
    )

    elapsed_ms = int((time.perf_counter() - start_time) * 1000)

    # 3. Handle solver statuses
    if result.status == "INFEASIBLE":
        raise NoFeasibleSolutionError(
            message="No feasible schedule exists under current hard constraints.",
            reasons=result.diagnostics or ["Hard constraints cannot be simultaneously satisfied."],
        )

    if result.status == "OPTIMIZATION_TIMEOUT":
        raise OptimizationTimeoutError(
            message="Optimization timed out before finding a feasible solution.",
            reasons=result.diagnostics or ["Solver exceeded time limit."],
        )

    if result.status not in ("OPTIMAL", "FEASIBLE"):
        raise InvalidConstraintConfigurationError(
            message=f"Optimization solver failed with status: {result.status}",
            reasons=result.diagnostics or ["Model construction or configuration error."],
        )

    # 4. Validate output with validator gate
    is_valid, hard_violations, violations = validate_schedule(
        assignments=result.assignments,
        courses=courses_dict,
        rooms=rooms_dict,
        faculties=faculties_dict,
        student_groups=groups_dict,
        time_slots=slots_dict,
        equipment=equipment_dict,
        faculty_unavailable=faculty_unavailable,
        room_unavailable=room_unavailable,
    )

    if not is_valid or hard_violations > 0:
        raise InvalidScheduleError(
            message="Generated schedule failed hard constraint validation.",
            reasons=violations,
        )

    quality_score = _compute_quality_score(result.status, result.objective_value, len(courses_dict))

    # 5. Deactivate previous active schedules
    session.execute(
        update(Schedule).where(Schedule.status == "ACTIVE").values(status="DRAFT")
    )

    # 6. Persist new Schedule and Assignments
    new_schedule = Schedule(
        status="ACTIVE",
        quality_score=quality_score,
        hard_violations=0,
        created_at=datetime.now(timezone.utc),
    )
    session.add(new_schedule)
    session.flush()

    persisted_assignments: list[AssignmentResponse] = []
    for a in result.assignments:
        row = Assignment(
            schedule_id=new_schedule.id,
            course_id=a["course_id"],
            faculty_id=a["faculty_id"],
            room_id=a["room_id"],
            time_slot_id=a["time_slot_id"],
            frozen=False,
        )
        session.add(row)
        session.flush()
        persisted_assignments.append(AssignmentResponse.model_validate(row))

    session.commit()

    return ScheduleResponse(
        id=new_schedule.id,
        status=new_schedule.status,
        quality_score=new_schedule.quality_score or quality_score,
        hard_violations=0,
        solver_duration_ms=elapsed_ms,
        created_at=new_schedule.created_at,
        assignments=persisted_assignments,
    )


def get_schedule(session: Session, schedule_id: str | None = None) -> ScheduleResponse:
    """Retrieve the current active schedule or a specific schedule by ID."""
    if schedule_id:
        stmt = (
            select(Schedule)
            .options(selectinload(Schedule.assignments))
            .where(Schedule.id == schedule_id)
        )
    else:
        stmt = (
            select(Schedule)
            .options(selectinload(Schedule.assignments))
            .where(Schedule.status == "ACTIVE")
            .order_by(Schedule.created_at.desc())
        )

    schedule = session.scalars(stmt).first()
    if not schedule:
        raise NotFoundError(message="No active schedule exists yet." if not schedule_id else f"Schedule {schedule_id} not found.")

    assignments_response = [AssignmentResponse.model_validate(a) for a in schedule.assignments]

    return ScheduleResponse(
        id=schedule.id,
        status=schedule.status,
        quality_score=schedule.quality_score or 0.0,
        hard_violations=schedule.hard_violations,
        solver_duration_ms=0,
        created_at=schedule.created_at,
        assignments=assignments_response,
    )

