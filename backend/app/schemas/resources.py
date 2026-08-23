"""Pydantic schemas for master data entities and list responses."""
from __future__ import annotations

from datetime import time
from typing import Any, Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field, field_validator


DayOfWeekType = Literal["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"]
RoomTypeEnum = Literal["STANDARD", "LAB"]


class CourseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    student_group_id: str
    faculty_id: str
    sessions_per_week: int
    duration_minutes: int
    required_room_type: str
    required_equipment_ids: list[str] = Field(default_factory=list)


class FacultyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    department: str
    max_weekly_load: int


class RoomResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    room_type: str
    capacity: int


class EquipmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    room_id: str | None = None


class StudentGroupResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    strength: int


class TimeSlotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    day_of_week: str
    start_time: str
    end_time: str

    @field_validator("start_time", "end_time", mode="before")
    @classmethod
    def format_time_str(cls, v: Any) -> str:
        if isinstance(v, time):
            return v.strftime("%H:%M")
        return str(v)


T = TypeVar("T")


class ListEnvelope(BaseModel, Generic[T]):
    items: list[T]
    count: int


CourseListResponse = ListEnvelope[CourseResponse]
FacultyListResponse = ListEnvelope[FacultyResponse]
RoomListResponse = ListEnvelope[RoomResponse]
EquipmentListResponse = ListEnvelope[EquipmentResponse]
StudentGroupListResponse = ListEnvelope[StudentGroupResponse]
TimeSlotListResponse = ListEnvelope[TimeSlotResponse]

