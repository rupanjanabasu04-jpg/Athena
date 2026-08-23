"""Athena FastAPI application entry point (Member 4)."""
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.routes.health import router as health_router
from app.routes.resources import router as resources_router
from app.routes.schedule import router as schedule_router
from app.schemas.errors import DomainException, NotFoundError

app = FastAPI(
    title="Athena API",
    description="Smart Resource Scheduling & Dynamic Conflict Resolution System",
    version="0.1.0",
)

cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")
origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(NotFoundError)
async def not_found_exception_handler(request: Request, exc: NotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"error": exc.error_code, "message": exc.message, "reasons": exc.reasons},
    )


@app.exception_handler(DomainException)
async def domain_exception_handler(request: Request, exc: DomainException) -> JSONResponse:
    status_code = 500
    if exc.error_code == "RESOURCE_UNAVAILABLE":
        status_code = 409
    elif exc.error_code == "NOT_FOUND":
        status_code = 404
    return JSONResponse(
        status_code=status_code,
        content={"error": exc.error_code, "message": exc.message, "reasons": exc.reasons},
    )


app.include_router(health_router)
app.include_router(resources_router)
app.include_router(schedule_router)
