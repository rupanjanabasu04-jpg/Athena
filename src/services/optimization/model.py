from dataclasses import dataclass, field
from typing import Any

from ortools.sat.python import cp_model


@dataclass(frozen=True)
class AssignmentKey:
    """Identifies one possible course/room/faculty/time assignment."""

    course_id: str
    room_id: str
    faculty_id: str
    time_slot_id: str


@dataclass
class OptimizationModel:
    """Container for the CP-SAT model and its decision variables."""

    model: cp_model.CpModel = field(default_factory=cp_model.CpModel)

    # X[c, r, f, t] -> CP-SAT Boolean decision variable
    variables: dict[AssignmentKey, cp_model.IntVar] = field(
        default_factory=dict
    )

    # Original input data, kept available to constraints/objectives/solver.
    courses: list[dict[str, Any]] = field(default_factory=list)
    rooms: list[dict[str, Any]] = field(default_factory=list)
    faculties: list[dict[str, Any]] = field(default_factory=list)
    student_groups: list[dict[str, Any]] = field(default_factory=list)
    time_slots: list[dict[str, Any]] = field(default_factory=list)
    equipment: list[dict[str, Any]] = field(default_factory=list)
    feasible_assignments: list[AssignmentKey] = field(default_factory=list)

    def add_variable(
        self,
        course_id: str,
        room_id: str,
        faculty_id: str,
        time_slot_id: str,
    ) -> cp_model.IntVar:
        """Create and register one binary scheduling decision variable."""

        key = AssignmentKey(
            course_id=course_id,
            room_id=room_id,
            faculty_id=faculty_id,
            time_slot_id=time_slot_id,
        )

        if key in self.variables:
            return self.variables[key]

        variable = self.model.NewBoolVar(
            f"x_{course_id}_{room_id}_{faculty_id}_{time_slot_id}"
        )

        self.variables[key] = variable
        return variable

    def variables_for_course(
        self,
        course_id: str,
    ) -> list[cp_model.IntVar]:
        """Return all possible assignments for one course session."""

        return [
            variable
            for key, variable in self.variables.items()
            if key.course_id == course_id
        ]

    def variables_for_faculty_time(
        self,
        faculty_id: str,
        time_slot_id: str,
    ) -> list[cp_model.IntVar]:
        """Return assignments using a faculty member at a time slot."""

        return [
            variable
            for key, variable in self.variables.items()
            if key.faculty_id == faculty_id
            and key.time_slot_id == time_slot_id
        ]

    def variables_for_room_time(
        self,
        room_id: str,
        time_slot_id: str,
    ) -> list[cp_model.IntVar]:
        """Return assignments using a room at a time slot."""

        return [
            variable
            for key, variable in self.variables.items()
            if key.room_id == room_id
            and key.time_slot_id == time_slot_id
        ]

    def variables_for_student_group_time(
        self,
        student_group_id: str,
        time_slot_id: str,
    ) -> list[cp_model.IntVar]:
        """Return assignments for a student group at a time slot."""

        course_ids = {
            course["id"]
            for course in self.courses
            if course.get("student_group_id") == student_group_id
        }

        return [
            variable
            for key, variable in self.variables.items()
            if key.course_id in course_ids
            and key.time_slot_id == time_slot_id
        ]


def build_model(
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    student_groups: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
    equipment: list[dict[str, Any]] | None = None,
) -> OptimizationModel:
    """
    Build the initial CP-SAT decision model.

    Faculty is fixed per course for the MVP, according to the
    project optimization specification.

    Hard-constraint filtering is handled in constraints.py.
    This function creates only the model container and candidate
    assignment variables.
    """

    optimization_model = OptimizationModel(
        courses=courses,
        rooms=rooms,
        faculties=faculties,
        student_groups=student_groups,
        time_slots=time_slots,
        equipment=equipment or [],
    )

    for course in courses:
        course_id = course["id"]
        faculty_id = course["faculty_id"]

        for room in rooms:
            room_id = room["id"]

            for time_slot in time_slots:
                time_slot_id = time_slot["id"]

                optimization_model.add_variable(
                    course_id=course_id,
                    room_id=room_id,
                    faculty_id=faculty_id,
                    time_slot_id=time_slot_id,
                )

    return optimization_model