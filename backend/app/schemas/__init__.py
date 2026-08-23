"""Pydantic request and response contracts for the FastAPI layer."""
from app.schemas.errors import (
    ApiErrorResponse, DomainException, InvalidConstraintConfigurationError,
    InvalidScheduleError, NoFeasibleSolutionError, NotFoundError,
    OptimizationTimeoutError, ResourceUnavailableError,
)
from app.schemas.health import HealthResponse
from app.schemas.resources import (
    CourseListResponse, CourseResponse, DayOfWeekType, EquipmentListResponse,
    EquipmentResponse, FacultyListResponse, FacultyResponse, ListEnvelope,
    RoomListResponse, RoomResponse, RoomTypeEnum, StudentGroupListResponse,
    StudentGroupResponse, TimeSlotListResponse, TimeSlotResponse,
)
from app.schemas.schedule import (
    AssignmentResponse, ObjectiveWeightsSchema, ScheduleGenerateRequest,
    ScheduleResponse,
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
    "AssignmentResponse",
    "ScheduleResponse",
    "ScheduleGenerateRequest",
    "ObjectiveWeightsSchema",
    "ApiErrorResponse",
    "DomainException",
    "NoFeasibleSolutionError",
    "OptimizationTimeoutError",
    "InvalidConstraintConfigurationError",
    "ResourceUnavailableError",
    "InvalidScheduleError",
    "NotFoundError",
]
