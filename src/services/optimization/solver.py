from dataclasses import dataclass, field
from typing import Any

from ortools.sat.python import cp_model

from .constraints import (
    add_hard_constraints,
    filter_feasible_candidates,
)
from .model import AssignmentKey, OptimizationModel
from .objectives import ObjectiveWeights, add_objectives


@dataclass
class OptimizationResult:
    """Structured result returned by the optimization engine."""

    status: str
    assignments: list[dict[str, str]] = field(default_factory=list)
    objective_value: float | None = None
    hard_violations: int = 0
    diagnostics: list[str] = field(default_factory=list)


def optimize_schedule(
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    student_groups: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
    equipment: list[dict[str, Any]] | None = None,
    faculty_availability: list[dict[str, Any]] | None = None,
    room_availability: list[dict[str, Any]] | None = None,
    weights: ObjectiveWeights | None = None,
    previous_assignments: set[AssignmentKey] | None = None,
    time_limit_seconds: float = 30.0,
) -> OptimizationResult:
    """
    Generate an optimized schedule using OR-Tools CP-SAT.

    The process is:

    1. Filter all possible assignments using hard constraints HC-5 to HC-11.
    2. Create CP-SAT variables ONLY for feasible assignments.
    3. Add hard constraints HC-1 to HC-4.
    4. Add optimization objectives.
    5. Solve the CP-SAT model.
    """

    # ---------------------------------------------------------
    # STEP 1: Find feasible candidate assignments
    # ---------------------------------------------------------

    feasible_assignments = filter_feasible_candidates(
        courses=courses,
        rooms=rooms,
        faculties=faculties,
        student_groups=student_groups,
        time_slots=time_slots,
        equipment=equipment,
        faculty_availability=faculty_availability,
        room_availability=room_availability,
    )

    if not feasible_assignments:
        return OptimizationResult(
            status="INFEASIBLE",
            assignments=[],
            objective_value=None,
            hard_violations=0,
            diagnostics=_diagnose_no_candidates(
                courses=courses,
                rooms=rooms,
                faculties=faculties,
                time_slots=time_slots,
            ),
        )

    # ---------------------------------------------------------
    # STEP 2: Create the optimization model
    # ---------------------------------------------------------
    #
    # IMPORTANT:
    # We must create variables for the feasible assignments.
    #
    # The previous implementation created an empty
    # OptimizationModel.variables dictionary, which caused
    # HC-1 to become:
    #
    #     sum([]) == 1
    #
    # and therefore made the model INFEASIBLE.
    #
    # ---------------------------------------------------------

    optimization_model = OptimizationModel(
        courses=courses,
        rooms=rooms,
        faculties=faculties,
        student_groups=student_groups,
        time_slots=time_slots,
        equipment=equipment or [],
        feasible_assignments=list(feasible_assignments),
    )

    # Create ONE Boolean variable for every feasible candidate.
    for assignment in feasible_assignments:
        (
            course_id,
            room_id,
            faculty_id,
            time_slot_id,
        ) = assignment

        optimization_model.add_variable(
            course_id=course_id,
            room_id=room_id,
            faculty_id=faculty_id,
            time_slot_id=time_slot_id,
        )

    # ---------------------------------------------------------
    # STEP 3: Add hard constraints HC-1 through HC-4
    # ---------------------------------------------------------

    add_hard_constraints(optimization_model)

    # ---------------------------------------------------------
    # STEP 4: Add optimization objectives
    # ---------------------------------------------------------

    add_objectives(
        optimization_model,
        weights=weights,
        previous_assignments=previous_assignments,
    )

    # ---------------------------------------------------------
    # STEP 5: Configure CP-SAT solver
    # ---------------------------------------------------------

    solver = cp_model.CpSolver()

    solver.parameters.max_time_in_seconds = time_limit_seconds
    solver.parameters.num_search_workers = 8

    # ---------------------------------------------------------
    # STEP 6: Solve
    # ---------------------------------------------------------

    status = solver.Solve(optimization_model.model)

    # ---------------------------------------------------------
    # STEP 7: Process result
    # ---------------------------------------------------------

    if status == cp_model.OPTIMAL:
        return _build_success_result(
            optimization_model,
            solver,
            "OPTIMAL",
        )

    if status == cp_model.FEASIBLE:
        return _build_success_result(
            optimization_model,
            solver,
            "FEASIBLE",
        )

    if status == cp_model.INFEASIBLE:
        return OptimizationResult(
            status="INFEASIBLE",
            assignments=[],
            objective_value=None,
            hard_violations=0,
            diagnostics=_diagnose_infeasibility(
                courses=courses,
                rooms=rooms,
                faculties=faculties,
                time_slots=time_slots,
                feasible_assignments=feasible_assignments,
            ),
        )

    if status == cp_model.MODEL_INVALID:
        return OptimizationResult(
            status="MODEL_INVALID",
            assignments=[],
            objective_value=None,
            hard_violations=0,
            diagnostics=[
                "The CP-SAT model is invalid."
            ],
        )

    return OptimizationResult(
        status="OPTIMIZATION_TIMEOUT",
        assignments=[],
        objective_value=None,
        hard_violations=0,
        diagnostics=[
            "CP-SAT did not find a feasible solution "
            "within the configured time limit."
        ],
    )


def _build_success_result(
    optimization_model: OptimizationModel,
    solver: cp_model.CpSolver,
    status: str,
) -> OptimizationResult:
    """
    Convert a successful CP-SAT solution into structured output.
    """

    assignments: list[dict[str, str]] = []

    for key, variable in optimization_model.variables.items():

        if solver.Value(variable) == 1:
            assignments.append(
                {
                    "course_id": key.course_id,
                    "room_id": key.room_id,
                    "faculty_id": key.faculty_id,
                    "time_slot_id": key.time_slot_id,
                }
            )

    return OptimizationResult(
        status=status,
        assignments=assignments,
        objective_value=solver.ObjectiveValue(),
        hard_violations=0,
        diagnostics=[],
    )


def _diagnose_no_candidates(
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
) -> list[str]:
    """
    Explain why no feasible candidates were generated.
    """

    reasons: list[str] = []

    if not courses:
        reasons.append("No courses are available.")

    if not rooms:
        reasons.append("No rooms are available.")

    if not faculties:
        reasons.append("No faculty records are available.")

    if not time_slots:
        reasons.append("No time slots are available.")

    if not reasons:
        reasons.append(
            "No feasible assignment exists for the supplied courses "
            "and resources."
        )

    return reasons


def _diagnose_infeasibility(
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
    feasible_assignments: set[tuple[str, str, str, str]],
) -> list[str]:
    """
    Return best-effort diagnostic information for an infeasible model.
    """

    reasons: list[str] = []

    if not courses:
        reasons.append("No courses are available.")

    if not rooms:
        reasons.append("No rooms are available.")

    if not faculties:
        reasons.append("No faculty records are available.")

    if not time_slots:
        reasons.append("No time slots are available.")

    if feasible_assignments:
        reasons.append(
            "Feasible candidates exist, but the hard scheduling "
            "constraints prevent a complete schedule."
        )
    elif not reasons:
        reasons.append(
            "No assignment satisfies all hard constraints."
        )

    return reasons