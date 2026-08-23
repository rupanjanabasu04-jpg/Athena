"""Domain error exceptions and schemas matching API_CONTRACTS.md."""
from __future__ import annotations

from typing import Any
from pydantic import BaseModel, Field


class ApiErrorResponse(BaseModel):
    error: str
    message: str
    reasons: list[str] = Field(default_factory=list)


class DomainException(Exception):
    def __init__(self, message: str, reasons: list[str] | None = None, error_code: str = "INTERNAL_ERROR") -> None:
        super().__init__(message)
        self.message = message
        self.reasons = reasons or []
        self.error_code = error_code


class NoFeasibleSolutionError(DomainException):
    def __init__(self, message: str = "No feasible schedule exists under current hard constraints.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="NO_FEASIBLE_SOLUTION")


class OptimizationTimeoutError(DomainException):
    def __init__(self, message: str = "Optimization timed out before finding a feasible solution.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="OPTIMIZATION_TIMEOUT")


class InvalidConstraintConfigurationError(DomainException):
    def __init__(self, message: str = "Invalid constraint configuration.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="INVALID_CONSTRAINT_CONFIGURATION")


class ResourceUnavailableError(DomainException):
    def __init__(self, message: str = "Resource is currently unavailable.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="RESOURCE_UNAVAILABLE")


class InvalidScheduleError(DomainException):
    def __init__(self, message: str = "Schedule validation failed.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="INVALID_SCHEDULE")


class NotFoundError(DomainException):
    def __init__(self, message: str = "Resource not found.", reasons: list[str] | None = None) -> None:
        super().__init__(message, reasons, error_code="NOT_FOUND")

