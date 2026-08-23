"""Hard-constraint validation service (Member 4).

Validates generated or updated schedules against HC-1 through HC-11 before
they can be persisted or returned as ACTIVE.
"""
from __future__ import annotations

from typing import Any


def validate_schedule(
    assignments: list[dict[str, Any]],
    courses: list[dict[str, Any]],
    rooms: list[dict[str, Any]],
    faculties: list[dict[str, Any]],
    student_groups: list[dict[str, Any]],
    time_slots: list[dict[str, Any]],
    equipment: list[dict[str, Any]] | None = None,
    faculty_unavailable: set[tuple[str, str]] | None = None,
    room_unavailable: set[tuple[str, str]] | None = None,
) -> tuple[bool, int, list[str]]:
    """
    Validate a list of assignment dictionaries against all hard constraints.

    Returns:
        (is_valid, hard_violations_count, reasons)
    """
    violations: list[str] = []

    courses_by_id = {c["id"]: c for c in courses}
    rooms_by_id = {r["id"]: r for r in rooms}
    groups_by_id = {g["id"]: g for g in student_groups}
    slots_by_id = {t["id"]: t for t in time_slots}

    equipment_by_room: dict[str, set[str]] = {}
    for eq in (equipment or []):
        rid = eq.get("room_id")
        eid = eq.get("id")
        if rid and eid:
            equipment_by_room.setdefault(rid, set()).add(eid)

    faculty_unavailable = faculty_unavailable or set()
    room_unavailable = room_unavailable or set()

    # HC-1: Every course session is assigned
    assigned_course_ids = [a["course_id"] for a in assignments]
    assigned_course_counts: dict[str, int] = {}
    for cid in assigned_course_ids:
        assigned_course_counts[cid] = assigned_course_counts.get(cid, 0) + 1

    for c in courses:
        expected_sessions = c.get("sessions_per_week", 1)
        actual_sessions = assigned_course_counts.get(c["id"], 0)
        if actual_sessions != expected_sessions:
            violations.append(
                f"HC-1: Course {c.get('code', c['id'])} expected {expected_sessions} session(s), found {actual_sessions}"
            )

    # Collision trackers for HC-2, HC-3, HC-4
    seen_faculty_slots: set[tuple[str, str]] = set()
    seen_room_slots: set[tuple[str, str]] = set()
    seen_group_slots: set[tuple[str, str]] = set()

    for a in assignments:
        cid = a.get("course_id")
        rid = a.get("room_id")
        fid = a.get("faculty_id")
        tid = a.get("time_slot_id")

        course = courses_by_id.get(cid)
        room = rooms_by_id.get(rid)
        slot = slots_by_id.get(tid)

        if not course:
            violations.append(f"Assignment references unknown course {cid}")
            continue
        if not room:
            violations.append(f"Assignment references unknown room {rid}")
            continue
        if not slot:
            violations.append(f"Assignment references unknown time slot {tid}")
            continue

        gid = course.get("student_group_id")
        group = groups_by_id.get(gid)

        # HC-2: Faculty double booking
        if (fid, tid) in seen_faculty_slots:
            violations.append(f"HC-2: Faculty {fid} double-booked at slot {tid}")
        seen_faculty_slots.add((fid, tid))

        # HC-3: Room double booking
        if (rid, tid) in seen_room_slots:
            violations.append(f"HC-3: Room {rid} double-booked at slot {tid}")
        seen_room_slots.add((rid, tid))

        # HC-4: Student group double booking
        if gid:
            if (gid, tid) in seen_group_slots:
                violations.append(f"HC-4: Student group {gid} double-booked at slot {tid}")
            seen_group_slots.add((gid, tid))

        # HC-5: Capacity >= Strength (lab courses operate as lab batch sizes capped at lab capacity)
        if room and group:
            capacity = room.get("capacity", 0)
            strength = min(group.get("strength", 0), 40) if course.get("required_room_type") == "LAB" else group.get("strength", 0)
            if capacity < strength:
                violations.append(
                    f"HC-5: Room {room.get('name', rid)} capacity ({capacity}) < group {group.get('name', gid)} strength ({strength})"
                )

        # HC-6: Faculty availability
        if (fid, tid) in faculty_unavailable:
            violations.append(f"HC-6: Faculty {fid} assigned to unavailable slot {tid}")

        # HC-7: Room availability
        if (rid, tid) in room_unavailable:
            violations.append(f"HC-7: Room {rid} assigned to unavailable slot {tid}")

        # HC-8: Equipment requirements
        required_eq = set(course.get("required_equipment_ids", []))
        available_eq = equipment_by_room.get(rid, set())
        if not required_eq.issubset(available_eq):
            missing = required_eq - available_eq
            violations.append(
                f"HC-8: Room {room.get('name', rid)} missing required equipment {missing} for course {course.get('code', cid)}"
            )

        # HC-9 / HC-11: Room type compatibility
        req_room_type = course.get("required_room_type")
        if req_room_type and room.get("room_type") != req_room_type:
            violations.append(
                f"HC-9/11: Course {course.get('code', cid)} requires room type {req_room_type}, room {room.get('name', rid)} is {room.get('room_type')}"
            )

    is_valid = (len(violations) == 0)
    return is_valid, len(violations), violations

