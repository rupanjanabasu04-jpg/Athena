"""SQLAlchemy entities. Names and cardinality match DATABASE_DESIGN.md exactly."""
from __future__ import annotations

from datetime import datetime, time, timezone
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Time, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


def new_id() -> str:
    return str(uuid4())


class IdMixin:
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)


class StudentGroup(IdMixin, Base):
    __tablename__ = "student_groups"
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    strength: Mapped[int] = mapped_column(Integer, nullable=False)
    courses: Mapped[list["Course"]] = relationship(back_populates="student_group")


class Faculty(IdMixin, Base):
    __tablename__ = "faculty"
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    department: Mapped[str] = mapped_column(String(100), nullable=False)
    max_weekly_load: Mapped[int] = mapped_column(Integer, nullable=False)
    courses: Mapped[list["Course"]] = relationship(back_populates="faculty")
    availability: Mapped[list["FacultyAvailability"]] = relationship(back_populates="faculty", cascade="all, delete-orphan")


class Room(IdMixin, Base):
    __tablename__ = "rooms"
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    room_type: Mapped[str] = mapped_column(String(20), nullable=False)
    capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    equipment: Mapped[list["Equipment"]] = relationship(back_populates="room", cascade="all, delete-orphan")
    availability: Mapped[list["RoomAvailability"]] = relationship(back_populates="room", cascade="all, delete-orphan")


class Equipment(IdMixin, Base):
    __tablename__ = "equipment"
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    room_id: Mapped[str | None] = mapped_column(ForeignKey("rooms.id", ondelete="RESTRICT"), nullable=True)
    room: Mapped[Room | None] = relationship(back_populates="equipment")
    course_requirements: Mapped[list["CourseRequirement"]] = relationship(back_populates="equipment")


class TimeSlot(IdMixin, Base):
    __tablename__ = "time_slots"
    day_of_week: Mapped[str] = mapped_column(String(12), nullable=False)
    start_time: Mapped[time] = mapped_column(Time, nullable=False)
    end_time: Mapped[time] = mapped_column(Time, nullable=False)


class Course(IdMixin, Base):
    __tablename__ = "courses"
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    student_group_id: Mapped[str] = mapped_column(ForeignKey("student_groups.id", ondelete="RESTRICT"), nullable=False)
    faculty_id: Mapped[str] = mapped_column(ForeignKey("faculty.id", ondelete="RESTRICT"), nullable=False)
    sessions_per_week: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    required_room_type: Mapped[str] = mapped_column(String(20), nullable=False)
    student_group: Mapped[StudentGroup] = relationship(back_populates="courses")
    faculty: Mapped[Faculty] = relationship(back_populates="courses")
    requirements: Mapped[list["CourseRequirement"]] = relationship(back_populates="course", cascade="all, delete-orphan")


class CourseRequirement(IdMixin, Base):
    __tablename__ = "course_requirements"
    __table_args__ = (UniqueConstraint("course_id", "equipment_id", name="uq_course_equipment_requirement"),)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    equipment_id: Mapped[str] = mapped_column(ForeignKey("equipment.id", ondelete="RESTRICT"), nullable=False)
    course: Mapped[Course] = relationship(back_populates="requirements")
    equipment: Mapped[Equipment] = relationship(back_populates="course_requirements")


class FacultyAvailability(IdMixin, Base):
    __tablename__ = "faculty_availability"
    __table_args__ = (UniqueConstraint("faculty_id", "time_slot_id", name="uq_faculty_availability"),)
    faculty_id: Mapped[str] = mapped_column(ForeignKey("faculty.id", ondelete="CASCADE"), nullable=False)
    time_slot_id: Mapped[str] = mapped_column(ForeignKey("time_slots.id", ondelete="CASCADE"), nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    faculty: Mapped[Faculty] = relationship(back_populates="availability")


class RoomAvailability(IdMixin, Base):
    __tablename__ = "room_availability"
    __table_args__ = (UniqueConstraint("room_id", "time_slot_id", name="uq_room_availability"),)
    room_id: Mapped[str] = mapped_column(ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False)
    time_slot_id: Mapped[str] = mapped_column(ForeignKey("time_slots.id", ondelete="CASCADE"), nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    room: Mapped[Room] = relationship(back_populates="availability")


class Schedule(IdMixin, Base):
    __tablename__ = "schedules"
    status: Mapped[str] = mapped_column(String(20), nullable=False)
    quality_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    hard_violations: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    assignments: Mapped[list["Assignment"]] = relationship(back_populates="schedule", cascade="all, delete-orphan")


class Assignment(IdMixin, Base):
    __tablename__ = "assignments"
    __table_args__ = (
        UniqueConstraint("schedule_id", "faculty_id", "time_slot_id", name="uq_assignment_faculty_slot"),
        UniqueConstraint("schedule_id", "room_id", "time_slot_id", name="uq_assignment_room_slot"),
    )
    schedule_id: Mapped[str] = mapped_column(ForeignKey("schedules.id", ondelete="CASCADE"), index=True, nullable=False)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id", ondelete="RESTRICT"), index=True, nullable=False)
    faculty_id: Mapped[str] = mapped_column(ForeignKey("faculty.id", ondelete="RESTRICT"), nullable=False)
    room_id: Mapped[str] = mapped_column(ForeignKey("rooms.id", ondelete="RESTRICT"), nullable=False)
    time_slot_id: Mapped[str] = mapped_column(ForeignKey("time_slots.id", ondelete="RESTRICT"), nullable=False)
    frozen: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    schedule: Mapped[Schedule] = relationship(back_populates="assignments")


class Disruption(IdMixin, Base):
    __tablename__ = "disruptions"
    resource_type: Mapped[str] = mapped_column(String(20), nullable=False)
    resource_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False)
    triggered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    conflicts: Mapped[list["Conflict"]] = relationship(back_populates="disruption", cascade="all, delete-orphan")
    recommendations: Mapped[list["Recommendation"]] = relationship(back_populates="disruption", cascade="all, delete-orphan")


class Conflict(IdMixin, Base):
    __tablename__ = "conflicts"
    disruption_id: Mapped[str] = mapped_column(ForeignKey("disruptions.id", ondelete="CASCADE"), nullable=False)
    assignment_id: Mapped[str] = mapped_column(ForeignKey("assignments.id", ondelete="RESTRICT"), nullable=False)
    severity: Mapped[str] = mapped_column(String(12), nullable=False)
    disruption: Mapped[Disruption] = relationship(back_populates="conflicts")


class Recommendation(IdMixin, Base):
    __tablename__ = "recommendations"
    disruption_id: Mapped[str] = mapped_column(ForeignKey("disruptions.id", ondelete="CASCADE"), nullable=False)
    original_assignment_id: Mapped[str] = mapped_column(ForeignKey("assignments.id", ondelete="RESTRICT"), nullable=False)
    alternative_room_id: Mapped[str | None] = mapped_column(ForeignKey("rooms.id", ondelete="RESTRICT"), nullable=True)
    alternative_time_slot_id: Mapped[str | None] = mapped_column(ForeignKey("time_slots.id", ondelete="RESTRICT"), nullable=True)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    is_recommended: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    applied: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    reasons: Mapped[str] = mapped_column(String, nullable=False, default="[]")
    disruption: Mapped[Disruption] = relationship(back_populates="recommendations")
