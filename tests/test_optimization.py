from src.services.optimization.solver import optimize_schedule


def test_valid_schedule_generation():
    courses = [
        {
            "id": "C1",
            "faculty_id": "F1",
            "student_group_id": "G1",
            "duration_minutes": 60,
            "required_room_type": "CLASSROOM",
            "required_equipment_ids": [],
        }
    ]

    rooms = [
        {
            "id": "R1",
            "capacity": 50,
            "room_type": "CLASSROOM",
        }
    ]

    faculties = [
        {
            "id": "F1",
        }
    ]

    student_groups = [
        {
            "id": "G1",
            "strength": 30,
        }
    ]

    time_slots = [
        {
            "id": "T1",
            "start_time": "09:00",
            "end_time": "10:00",
        }
    ]

    result = optimize_schedule(
        courses=courses,
        rooms=rooms,
        faculties=faculties,
        student_groups=student_groups,
        time_slots=time_slots,
    )

    assert result.status in {"OPTIMAL", "FEASIBLE"}
    assert len(result.assignments) == 1

    assignment = result.assignments[0]

    assert assignment["course_id"] == "C1"
    assert assignment["room_id"] == "R1"
    assert assignment["faculty_id"] == "F1"
    assert assignment["time_slot_id"] == "T1"