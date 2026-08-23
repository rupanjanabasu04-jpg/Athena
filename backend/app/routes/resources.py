"""Master data resource routes (Member 4) implementing API_SPECIFICATION.md."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_session
from app.models import (
    Course, Equipment, Faculty, Room, StudentGroup, TimeSlot,
)
from app.schemas.resources import (
    CourseListResponse, CourseResponse, DayOfWeekType, EquipmentListResponse,
    EquipmentResponse, FacultyListResponse, FacultyResponse, RoomListResponse,
    RoomResponse, RoomTypeEnum, StudentGroupListResponse, StudentGroupResponse,
    TimeSlotListResponse, TimeSlotResponse,
)

router = APIRouter(tags=["resources"])


def _to_course_response(course: Course) -> CourseResponse:
    return CourseResponse(
        id=course.id,
        code=course.code,
        name=course.name,
        student_group_id=course.student_group_id,
        faculty_id=course.faculty_id,
        sessions_per_week=course.sessions_per_week,
        duration_minutes=course.duration_minutes,
        required_room_type=course.required_room_type,
        required_equipment_ids=[req.equipment_id for req in course.requirements] if course.requirements else [],
    )


@router.get("/courses", response_model=CourseListResponse)
def get_courses(
    student_group_id: str | None = Query(default=None, description="Filter by student group ID"),
    faculty_id: str | None = Query(default=None, description="Filter by faculty ID"),
    session: Session = Depends(get_session),
) -> CourseListResponse:
    """List all courses (FR-02) with optional student_group_id or faculty_id filtering."""
    stmt = select(Course).options(selectinload(Course.requirements))
    if student_group_id:
        stmt = stmt.where(Course.student_group_id == student_group_id)
    if faculty_id:
        stmt = stmt.where(Course.faculty_id == faculty_id)
    courses = list(session.scalars(stmt).all())
    items = [_to_course_response(c) for c in courses]
    return CourseListResponse(items=items, count=len(items))


@router.get("/faculty", response_model=FacultyListResponse)
def get_faculty(
    department: str | None = Query(default=None, description="Filter by department"),
    session: Session = Depends(get_session),
) -> FacultyListResponse:
    """List all faculty (FR-03) with optional department filtering."""
    stmt = select(Faculty)
    if department:
        stmt = stmt.where(Faculty.department == department)
    faculty_list = list(session.scalars(stmt).all())
    items = [FacultyResponse.model_validate(f) for f in faculty_list]
    return FacultyListResponse(items=items, count=len(items))


@router.get("/rooms", response_model=RoomListResponse)
def get_rooms(
    room_type: RoomTypeEnum | None = Query(default=None, description="Filter by room type (STANDARD | LAB)"),
    session: Session = Depends(get_session),
) -> RoomListResponse:
    """List all rooms including labs (FR-04, FR-05) with optional room_type filtering."""
    stmt = select(Room)
    if room_type:
        stmt = stmt.where(Room.room_type == room_type)
    rooms = list(session.scalars(stmt).all())
    items = [RoomResponse.model_validate(r) for r in rooms]
    return RoomListResponse(items=items, count=len(items))


@router.get("/equipment", response_model=EquipmentListResponse)
def get_equipment(
    room_id: str | None = Query(default=None, description="Filter by room ID"),
    session: Session = Depends(get_session),
) -> EquipmentListResponse:
    """List all equipment (FR-06) with optional room_id filtering."""
    stmt = select(Equipment)
    if room_id:
        stmt = stmt.where(Equipment.room_id == room_id)
    equipment_list = list(session.scalars(stmt).all())
    items = [EquipmentResponse.model_validate(e) for e in equipment_list]
    return EquipmentListResponse(items=items, count=len(items))


@router.get("/student-groups", response_model=StudentGroupListResponse)
def get_student_groups(
    session: Session = Depends(get_session),
) -> StudentGroupListResponse:
    """List all student groups (FR-07)."""
    stmt = select(StudentGroup)
    groups = list(session.scalars(stmt).all())
    items = [StudentGroupResponse.model_validate(g) for g in groups]
    return StudentGroupListResponse(items=items, count=len(items))


@router.get("/time-slots", response_model=TimeSlotListResponse)
def get_time_slots(
    day_of_week: DayOfWeekType | None = Query(default=None, description="Filter by day of week"),
    session: Session = Depends(get_session),
) -> TimeSlotListResponse:
    """List all discrete time slots (FR-08) with optional day_of_week filtering."""
    stmt = select(TimeSlot)
    if day_of_week:
        stmt = stmt.where(TimeSlot.day_of_week == day_of_week)
    slots = list(session.scalars(stmt).all())
    items = [TimeSlotResponse.model_validate(s) for s in slots]
    return TimeSlotListResponse(items=items, count=len(items))

