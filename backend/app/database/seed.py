"""Deterministic, idempotent synthetic demo data.

Run from ``backend`` with ``python -m app.database.seed``.  This command only
adds missing named fixtures; it never deletes operational data.
"""
from __future__ import annotations

from datetime import time

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.session import SessionLocal, initialize_database
from app.models import (
    Course, CourseRequirement, Equipment, Faculty, FacultyAvailability,
    Room, RoomAvailability, StudentGroup, TimeSlot,
)


GROUPS = [("CSE-2A", 55), ("CSE-2B", 48), ("CSE-3A", 42), ("CSE-3B", 38), ("ECE-2A", 46), ("ECE-3A", 36)]
FACULTY = [
    ("Dr. Meera Rao", "Computer Science", 18), ("Dr. Arjun Iyer", "Computer Science", 18),
    ("Dr. Priya Sen", "Computer Science", 16), ("Dr. Vikram Das", "Computer Science", 16),
    ("Dr. Ananya Bose", "Electronics", 18), ("Dr. Rohan Gupta", "Electronics", 16),
    ("Dr. Nisha Paul", "Mathematics", 18), ("Dr. Suman Dey", "Mathematics", 16),
    ("Dr. Kavita Roy", "Physics", 16), ("Dr. Amit Ghosh", "Electronics", 18),
]
ROOMS = [
    ("Room-101", "STANDARD", 60), ("Room-102", "STANDARD", 50), ("Room-103", "STANDARD", 45),
    ("Room-201", "STANDARD", 80), ("Room-202", "STANDARD", 40), ("Room-203", "STANDARD", 30),
    ("Lab-1", "LAB", 40), ("Lab-2", "LAB", 40), ("Lab-3", "LAB", 45),
]
EQUIPMENT = [("PC Cluster", "Lab-2"), ("PC Cluster", "Lab-3"), ("Oscilloscope Set", "Lab-2"),
             ("Oscilloscope Set", "Lab-3"), ("Network Rig", "Lab-1"), ("3D Printer", "Lab-3"),
             ("Chem Bench Kit", "Lab-1")]


def _get_or_create(session: Session, model, lookup: dict, **values):
    item = session.scalar(select(model).filter_by(**lookup))
    if item is None:
        item = model(**lookup, **values)
        session.add(item)
        session.flush()
    return item


def seed_database(session: Session) -> dict[str, int]:
    """Insert the documented demo fixture and return final entity counts."""
    groups = {name: _get_or_create(session, StudentGroup, {"name": name}, strength=strength) for name, strength in GROUPS}
    faculty = {name: _get_or_create(session, Faculty, {"name": name}, department=dept, max_weekly_load=load) for name, dept, load in FACULTY}
    rooms = {name: _get_or_create(session, Room, {"name": name}, room_type=kind, capacity=capacity) for name, kind, capacity in ROOMS}
    equipment = {}
    for name, room_name in EQUIPMENT:
        item = session.scalar(select(Equipment).where(Equipment.name == name, Equipment.room_id == rooms[room_name].id))
        if item is None:
            item = Equipment(name=name, room=rooms[room_name]); session.add(item); session.flush()
        equipment[(name, room_name)] = item

    slots = {}
    for day in ("MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"):
        for index, (start, end) in enumerate(((9, 11), (11, 13), (14, 16), (16, 18), (18, 20)), 1):
            item = session.scalar(select(TimeSlot).where(TimeSlot.day_of_week == day, TimeSlot.start_time == time(start), TimeSlot.end_time == time(end)))
            if item is None:
                item = TimeSlot(day_of_week=day, start_time=time(start), end_time=time(end)); session.add(item); session.flush()
            slots[f"{day}-{index}"] = item

    # 30 courses: two named Lab-2 disruption courses plus deterministic filler.
    course_specs = [
        ("CS201", "Data Structures Lab", "CSE-2A", "Dr. Meera Rao", "LAB", "PC Cluster"),
        ("CS340", "Embedded Systems Lab", "CSE-3B", "Dr. Arjun Iyer", "LAB", "Oscilloscope Set"),
        ("CS220", "Computer Networks Lab", "CSE-2B", "Dr. Priya Sen", "LAB", "Network Rig"),
        ("EC210", "Signals Lab", "ECE-2A", "Dr. Ananya Bose", "LAB", "Oscilloscope Set"),
        ("EC330", "IoT Prototyping", "ECE-3A", "Dr. Amit Ghosh", "LAB", "3D Printer"),
    ]
    course_specs += [(f"CS{101 + index}", f"Core Computing {index + 1}", GROUPS[index % 6][0], FACULTY[(index + 2) % 10][0], "STANDARD", None) for index in range(25)]
    for code, name, group, teacher, room_type, required_equipment in course_specs:
        course = _get_or_create(session, Course, {"code": code}, name=name, student_group_id=groups[group].id,
                                faculty_id=faculty[teacher].id, sessions_per_week=1, duration_minutes=120,
                                required_room_type=room_type)
        if required_equipment:
            compatible = "Lab-2" if code in {"CS201", "CS340"} else ("Lab-1" if required_equipment == "Network Rig" else "Lab-3")
            item = equipment[(required_equipment, compatible)]
            if not session.scalar(select(CourseRequirement).where(CourseRequirement.course_id == course.id, CourseRequirement.equipment_id == item.id)):
                session.add(CourseRequirement(course=course, equipment=item))

    # Explicit exceptions exercise HC-6/HC-7; absent rows mean available by convention.
    for person, slot_key in (("Dr. Meera Rao", "MONDAY-1"), ("Dr. Arjun Iyer", "TUESDAY-2"), ("Dr. Ananya Bose", "FRIDAY-5")):
        _get_or_create(session, FacultyAvailability, {"faculty_id": faculty[person].id, "time_slot_id": slots[slot_key].id}, is_available=False)
    for room_name, slot_key in (("Lab-2", "FRIDAY-5"), ("Room-101", "MONDAY-1"), ("Room-202", "WEDNESDAY-3")):
        _get_or_create(session, RoomAvailability, {"room_id": rooms[room_name].id, "time_slot_id": slots[slot_key].id}, is_available=False)

    session.commit()
    return {model.__tablename__: session.scalar(select(func.count()).select_from(model)) for model in (StudentGroup, Faculty, Room, Equipment, TimeSlot, Course)}


def main() -> None:
    initialize_database()
    with SessionLocal() as session:
        counts = seed_database(session)
    print("Seed complete: " + ", ".join(f"{name}={count}" for name, count in counts.items()))


if __name__ == "__main__":
    main()
