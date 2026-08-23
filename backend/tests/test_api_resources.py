"""API tests for master data resources (Member 4)."""
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.seed import seed_database
from app.database.session import Base, get_session
from app.main import app


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    with TestingSessionLocal() as session:
        seed_database(session)

    def override_get_session() -> Generator[Session, None, None]:
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_session] = override_get_session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_get_courses_returns_all_and_structure(client: TestClient) -> None:
    response = client.get("/courses")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "count" in data
    assert data["count"] == 30
    assert len(data["items"]) == 30

    first = data["items"][0]
    for key in ("id", "code", "name", "student_group_id", "faculty_id", "sessions_per_week", "duration_minutes", "required_room_type", "required_equipment_ids"):
        assert key in first


def test_get_courses_filter_by_student_group_and_faculty(client: TestClient) -> None:
    # First get student groups
    sg_res = client.get("/student-groups")
    sg_id = sg_res.json()["items"][0]["id"]

    filtered_courses = client.get(f"/courses?student_group_id={sg_id}")
    assert filtered_courses.status_code == 200
    courses_data = filtered_courses.json()
    assert courses_data["count"] > 0
    assert all(c["student_group_id"] == sg_id for c in courses_data["items"])

    # Faculty filter
    fac_res = client.get("/faculty")
    fac_id = fac_res.json()["items"][0]["id"]
    fac_courses = client.get(f"/courses?faculty_id={fac_id}")
    assert fac_courses.status_code == 200
    assert all(c["faculty_id"] == fac_id for c in fac_courses.json()["items"])


def test_get_courses_lab2_equipment_requirements(client: TestClient) -> None:
    response = client.get("/courses")
    assert response.status_code == 200
    cs201 = next(c for c in response.json()["items"] if c["code"] == "CS201")
    assert cs201["required_room_type"] == "LAB"
    assert len(cs201["required_equipment_ids"]) > 0


def test_get_faculty_all_and_filtered(client: TestClient) -> None:
    response = client.get("/faculty")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 10
    assert len(data["items"]) == 10

    # Filter by department
    cs_fac = client.get("/faculty?department=Computer Science")
    assert cs_fac.status_code == 200
    assert cs_fac.json()["count"] == 4
    assert all(f["department"] == "Computer Science" for f in cs_fac.json()["items"])


def test_get_rooms_all_and_filtered(client: TestClient) -> None:
    response = client.get("/rooms")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 9
    assert len(data["items"]) == 9

    # Filter LAB
    lab_rooms = client.get("/rooms?room_type=LAB")
    assert lab_rooms.status_code == 200
    assert lab_rooms.json()["count"] == 3
    assert all(r["room_type"] == "LAB" for r in lab_rooms.json()["items"])

    # Filter STANDARD
    std_rooms = client.get("/rooms?room_type=STANDARD")
    assert std_rooms.status_code == 200
    assert std_rooms.json()["count"] == 6
    assert all(r["room_type"] == "STANDARD" for r in std_rooms.json()["items"])

    # Invalid room_type returns 422
    invalid_res = client.get("/rooms?room_type=AUDITORIUM")
    assert invalid_res.status_code == 422


def test_get_equipment_all_and_filtered(client: TestClient) -> None:
    response = client.get("/equipment")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 7
    assert len(data["items"]) == 7

    # Filter by room_id
    room_id = data["items"][0]["room_id"]
    filtered = client.get(f"/equipment?room_id={room_id}")
    assert filtered.status_code == 200
    assert all(e["room_id"] == room_id for e in filtered.json()["items"])


def test_get_student_groups_all(client: TestClient) -> None:
    response = client.get("/student-groups")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 6
    assert len(data["items"]) == 6
    for group in data["items"]:
        assert "id" in group
        assert "name" in group
        assert "strength" in group
        assert group["strength"] > 0


def test_get_time_slots_all_filtered_and_format(client: TestClient) -> None:
    response = client.get("/time-slots")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 25
    assert len(data["items"]) == 25

    # Filter by day_of_week
    monday_slots = client.get("/time-slots?day_of_week=MONDAY")
    assert monday_slots.status_code == 200
    assert monday_slots.json()["count"] == 5
    assert all(s["day_of_week"] == "MONDAY" for s in monday_slots.json()["items"])

    # Check time format HH:MM
    first_slot = data["items"][0]
    assert ":" in first_slot["start_time"]
    assert ":" in first_slot["end_time"]

    # Invalid day_of_week returns 422
    invalid_day = client.get("/time-slots?day_of_week=SUNDAY")
    assert invalid_day.status_code == 422

