"""Schedule router (Member 4) implementing API_SPECIFICATION.md."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.schemas.schedule import ScheduleGenerateRequest, ScheduleResponse
from app.services.scheduler import generate_schedule, get_schedule

router = APIRouter(tags=["schedule"])


@router.get("/schedule", response_model=ScheduleResponse)
def read_schedule(
    schedule_id: str | None = Query(default=None, description="Optional schedule ID; defaults to latest ACTIVE schedule"),
    session: Session = Depends(get_session),
) -> ScheduleResponse:
    """Retrieve the current active schedule or specified schedule by ID (FR-13, FR-32)."""
    return get_schedule(session=session, schedule_id=schedule_id)


@router.post("/schedule/generate", response_model=ScheduleResponse)
def create_schedule(
    request: ScheduleGenerateRequest | None = None,
    session: Session = Depends(get_session),
) -> ScheduleResponse:
    """Run CP-SAT solver over current data and produce a new active schedule (FR-13 through FR-16)."""
    return generate_schedule(session=session, request=request)

