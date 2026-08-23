"""Pydantic request and response contracts for the FastAPI layer."""
from app.schemas.health import HealthResponse
from app.schemas.resources import (
    CourseListResponse, CourseResponse, DayOfWeekType, EquipmentListResponse,
    EquipmentResponse, FacultyListResponse, FacultyResponse, ListEnvelope,
    RoomListResponse, RoomResponse, RoomTypeEnum, StudentGroupListResponse,
    StudentGroupResponse, TimeSlotListResponse, TimeSlotResponse,
)

__all__ = [
    "HealthResponse",
    "CourseResponse",
    "CourseListResponse",
    "FacultyResponse",
    "FacultyListResponse",
    "RoomResponse",
    "RoomListResponse",
    "EquipmentResponse",
    "EquipmentListResponse",
    "StudentGroupResponse",
    "StudentGroupListResponse",
    "TimeSlotResponse",
    "TimeSlotListResponse",
    "DayOfWeekType",
    "RoomTypeEnum",
    "ListEnvelope",
]
