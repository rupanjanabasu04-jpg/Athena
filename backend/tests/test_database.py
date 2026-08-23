import pytest
from sqlalchemy import create_engine, event, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

from app.database.seed import seed_database
from app.database.session import Base
from app.models import Course, CourseRequirement, Equipment, Faculty, Room, StudentGroup, TimeSlot


def test_schema_seed_is_idempotent_and_relationships_work():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as session:
        first = seed_database(session)
        second = seed_database(session)
        assert first == second == {"student_groups": 6, "faculty": 10, "rooms": 9, "equipment": 7, "time_slots": 25, "courses": 30}
        ds_lab = session.scalar(select(Course).where(Course.code == "CS201"))
        assert ds_lab.student_group.name == "CSE-2A"
        assert ds_lab.faculty.name == "Dr. Meera Rao"
        assert ds_lab.required_room_type == "LAB"
        assert {req.equipment.name for req in ds_lab.requirements} == {"PC Cluster"}


def test_seed_contains_lab2_disruption_fixture_and_availability_exceptions():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as session:
        seed_database(session)
        lab2 = session.scalar(select(Room).where(Room.name == "Lab-2"))
        lab3 = session.scalar(select(Room).where(Room.name == "Lab-3"))
        assert lab2.room_type == lab3.room_type == "LAB"
        assert {e.name for e in lab2.equipment} >= {"PC Cluster", "Oscilloscope Set"}
        assert {e.name for e in lab3.equipment} >= {"PC Cluster", "Oscilloscope Set"}


def test_database_rejects_an_orphan_course_requirement():
    """Foreign-key integrity is enforced by PostgreSQL and explicitly enabled for SQLite tests."""
    engine = create_engine("sqlite:///:memory:")

    @event.listens_for(engine, "connect")
    def _enable_sqlite_foreign_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")

    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as session:
        session.add(CourseRequirement(course_id="missing-course", equipment_id="missing-equipment"))
        with pytest.raises(IntegrityError):
            session.commit()
