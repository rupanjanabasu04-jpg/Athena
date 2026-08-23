"""Pydantic schemas for schedule and assignment contracts."""
from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class AssignmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    schedule_id: str
    course_id: str
    faculty_id: str
    room_id: str
    time_slot_id: str
    frozen: bool = False


class ScheduleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    status: str
    quality_score: float
    hard_violations: int = 0
    solver_duration_ms: int
    created_at: datetime
    assignments: list[AssignmentResponse] = Field(default_factory=list)


class ObjectiveWeightsSchema(BaseModel):
    faculty_idle: float = 1.0
    room_utilization: float = 1.0
    workload_balance: float = 1.0


class ScheduleGenerateRequest(BaseModel):
    solver_timeout_seconds: int = 60
    objective_weights: ObjectiveWeightsSchema | None = None

