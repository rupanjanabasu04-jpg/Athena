from datetime import datetime
from typing import Any

from .model import OptimizationModel


def add_hard_constraints(
    optimization_model: OptimizationModel,
) -> None:
    """
    Add the hard scheduling constraints HC-1 through HC-4.

    HC-5 through HC-11 are enforced during candidate filtering.
    """

    model = optimization_model.model
    variables = optimization_model.variables
    courses = optimization_model.courses

    # HC-1: Every required session must be assigned exactly once.
    for course in courses:
        course_id = course["id"]

        course_variables = [
            variable
            for key, variable in variables.items()
            if key.course_id == course_id
        ]

        model.Add(sum(course_variables) == 1)

    # HC-2: No faculty double-booking.
    faculty_ids = {
        key.faculty_id for key in variables
    }

    time_slot_ids = {
        key.time_slot_id for key in variables
    }

    for faculty_id in faculty_ids:
        for time_slot_id in time_slot_ids:
            faculty_variables = [
                variable
                for key, variable in variables.items()
                if key.faculty_id == faculty_id
                and key.time_slot_id == time_slot_id
            ]

            if faculty_variables:
                model.Add(sum(faculty_variables) <= 1)

    # HC-3: No room double-booking.
    room_ids = {
        key.room_id for key in variables
    }

    for room_id in room_ids:
        for time_slot_id in time_slot_ids:
            room_variables = [
                variable
                for key, variable in variables.items()
                if key.room_id == room_id
                and key.time_slot_id == time_slot_id
            ]

            if room_variables:
                model.Add(sum(room_variables) <= 1)

    # HC-4: No student-group double-booking.
    for student_group in optimization_model.student_groups:
        student_group_id = student_group["id"]

        group_course_ids = {
            course["id"]
            for course in courses
            if course.get("student_group_id") == student_group_id
        }

        for time_slot_id in time_slot_ids:
            group_variables = [
                variable
                for key, variable in variables.items()
                if key.course_id in group_course_ids
                and key.time_slot_id == time_slot_id
            ]

            if group_variables:
                model.Add(sum(group_variables) <= 1)


def filter_feasible_candidates(
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    student_groups: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
    equipment: list[dict[str, Any]] | None = None,
    faculty_availability: list[dict[str, Any]] | None = None,
    room_availability: list[dict[str, Any]] | None = None,
) -> set[tuple[str, str, str, str]]:
    """
    Filter feasible course-room-faculty-time assignments.

    HC-5: room capacity
    HC-6: faculty availability
    HC-7: room availability
    HC-8: equipment requirements
    HC-9: room compatibility
    HC-10: session duration
    HC-11: room/laboratory compatibility
    """

    equipment = equipment or []
    faculty_availability = faculty_availability or []
    room_availability = room_availability or []

    student_group_strength = {
        group["id"]: group.get("strength", 0)
        for group in student_groups
    }

    faculty_ids = {
        faculty["id"]
        for faculty in faculties
        if "id" in faculty
    }

    faculty_available = _build_availability_set(
        faculty_availability,
        resource_key="faculty_id",
    )

    room_available = _build_availability_set(
        room_availability,
        resource_key="room_id",
    )

    equipment_by_room: dict[str, set[str]] = {}

    for item in equipment:
        room_id = item.get("room_id")
        equipment_id = item.get("id")

        if room_id and equipment_id:
            equipment_by_room.setdefault(
                room_id,
                set(),
            ).add(equipment_id)

    feasible: set[tuple[str, str, str, str]] = set()

    for course in courses:
        course_id = course["id"]
        faculty_id = course.get("faculty_id")

        if not faculty_id or faculty_id not in faculty_ids:
            continue

        group_id = course.get("student_group_id")
        group_strength = student_group_strength.get(
            group_id,
            0,
        )

        required_room_type = course.get(
            "required_room_type"
        )

        required_equipment = set(
            course.get(
                "required_equipment_ids",
                [],
            )
        )

        for room in rooms:
            room_id = room.get("id")

            if not room_id:
                continue

            # HC-5: room capacity.
            capacity = room.get("capacity", 0)

            if capacity < group_strength:
                continue

            # HC-9 / HC-11: room compatibility.
            if (
                required_room_type
                and room.get("room_type") != required_room_type
            ):
                continue

            # HC-8: equipment requirements.
            available_equipment = equipment_by_room.get(
                room_id,
                set(),
            )

            if not required_equipment.issubset(
                available_equipment
            ):
                continue

            for time_slot in time_slots:
                time_slot_id = time_slot.get("id")

                if not time_slot_id:
                    continue

                # HC-6: faculty availability.
                # An empty availability list means
                # no availability restriction was supplied.
                if (
                    faculty_available
                    and (
                        faculty_id,
                        time_slot_id,
                    ) not in faculty_available
                ):
                    continue

                # HC-7: room availability.
                # An empty availability list means
                # no availability restriction was supplied.
                if (
                    room_available
                    and (
                        room_id,
                        time_slot_id,
                    ) not in room_available
                ):
                    continue

                # HC-10: duration must fit inside the slot.
                if not _duration_fits(
                    course,
                    time_slot,
                ):
                    continue

                feasible.add(
                    (
                        course_id,
                        room_id,
                        faculty_id,
                        time_slot_id,
                    )
                )

    return feasible


def _build_availability_set(
    availability: list[dict[str, Any]],
    resource_key: str,
) -> set[tuple[str, str]]:
    """Convert availability records into resource/time-slot pairs."""

    result: set[tuple[str, str]] = set()

    for item in availability:
        resource_id = item.get(resource_key)
        time_slot_id = item.get("time_slot_id")

        if resource_id and time_slot_id:
            result.add(
                (
                    resource_id,
                    time_slot_id,
                )
            )

    return result


def _duration_fits(
    course: dict[str, Any],
    time_slot: dict[str, Any],
) -> bool:
    """HC-10: verify that session duration fits the time slot."""

    duration = course.get("duration_minutes")

    if duration is None:
        return True

    start = time_slot.get("start_time")
    end = time_slot.get("end_time")

    if not start or not end:
        return True

    try:
        start_time = datetime.strptime(
            start,
            "%H:%M",
        )

        end_time = datetime.strptime(
            end,
            "%H:%M",
        )

        available_minutes = int(
            (
                end_time - start_time
            ).total_seconds()
            / 60
        )

        return int(duration) <= available_minutes

    except (ValueError, TypeError):
        return True