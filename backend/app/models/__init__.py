"""Persistence models following DATABASE_DESIGN.md."""
from app.models.entities import (
    Assignment, Conflict, Course, CourseRequirement, Disruption, Equipment,
    Faculty, FacultyAvailability, Recommendation, Room, RoomAvailability,
    Schedule, StudentGroup, TimeSlot,
)

__all__ = [
    "Assignment", "Conflict", "Course", "CourseRequirement", "Disruption", "Equipment",
    "Faculty", "FacultyAvailability", "Recommendation", "Room", "RoomAvailability",
    "Schedule", "StudentGroup", "TimeSlot",
]
