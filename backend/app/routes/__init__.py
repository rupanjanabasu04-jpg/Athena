"""FastAPI routers owned by Member 4."""
from app.routes.health import router as health_router
from app.routes.resources import router as resources_router
from app.routes.schedule import router as schedule_router

__all__ = ["health_router", "resources_router", "schedule_router"]
