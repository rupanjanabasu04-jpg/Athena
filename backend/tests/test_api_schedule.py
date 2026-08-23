"""API tests for Schedule endpoints (Member 4)."""
from collections.abc import Generator
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.seed import seed_database
from app.database.session import Base, get_session
from app.main import app
from src.services.optimization.solver import OptimizationResult


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    with TestingSessionLocal() as session:
        seed_database(session)

    def override_get_session() -> Generator[Session, None, None]:
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_session] = override_get_session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_get_schedule_404_when_no_active_schedule(client: TestClient) -> None:
    response = client.get("/schedule")
    assert response.status_code == 404
    data = response.json()
    assert data["error"] == "NOT_FOUND"
    assert "No active schedule" in data["message"]


def test_post_schedule_generate_end_to_end_and_get_schedule(client: TestClient) -> None:
    # 1. Generate schedule
    gen_response = client.post("/schedule/generate", json={"solver_timeout_seconds": 60})
    assert gen_response.status_code == 200
    gen_data = gen_response.json()

    assert gen_data["status"] == "ACTIVE"
    assert gen_data["hard_violations"] == 0
    assert gen_data["quality_score"] > 0
    assert "id" in gen_data
    assert "created_at" in gen_data
    assert "solver_duration_ms" in gen_data
    assert len(gen_data["assignments"]) == 30

    schedule_id = gen_data["id"]

    # 2. Get active schedule
    get_response = client.get("/schedule")
    assert get_response.status_code == 200
    get_data = get_response.json()
    assert get_data["id"] == schedule_id
    assert get_data["status"] == "ACTIVE"
    assert len(get_data["assignments"]) == 30

    # 3. Get schedule by ID query param
    get_by_id = client.get(f"/schedule?schedule_id={schedule_id}")
    assert get_by_id.status_code == 200
    assert get_by_id.json()["id"] == schedule_id


def test_post_schedule_generate_with_custom_weights(client: TestClient) -> None:
    payload = {
        "solver_timeout_seconds": 30,
        "objective_weights": {
            "faculty_idle": 2.0,
            "room_utilization": 1.5,
            "workload_balance": 1.0,
        },
    }
    response = client.post("/schedule/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ACTIVE"
    assert data["hard_violations"] == 0
    assert len(data["assignments"]) == 30


def test_post_schedule_generate_infeasible_returns_500_domain_envelope(client: TestClient) -> None:
    infeasible_result = OptimizationResult(
        status="INFEASIBLE",
        assignments=[],
        objective_value=None,
        hard_violations=0,
        diagnostics=["Insufficient LAB rooms for required lab sessions"],
    )

    with patch("app.services.scheduler.optimize_schedule", return_value=infeasible_result):
        response = client.post("/schedule/generate", json={})
        assert response.status_code == 500
        data = response.json()
        assert data["error"] == "NO_FEASIBLE_SOLUTION"
        assert "No feasible schedule exists" in data["message"]
        assert "Insufficient LAB rooms for required lab sessions" in data["reasons"]


def test_post_schedule_generate_timeout_returns_500_domain_envelope(client: TestClient) -> None:
    timeout_result = OptimizationResult(
        status="OPTIMIZATION_TIMEOUT",
        assignments=[],
        objective_value=None,
        hard_violations=0,
        diagnostics=["CP-SAT did not find a feasible solution within time limit."],
    )

    with patch("app.services.scheduler.optimize_schedule", return_value=timeout_result):
        response = client.post("/schedule/generate", json={})
        assert response.status_code == 500
        data = response.json()
        assert data["error"] == "OPTIMIZATION_TIMEOUT"
        assert "timed out" in data["message"]


def test_post_schedule_generate_invalid_request_returns_422(client: TestClient) -> None:
    response = client.post("/schedule/generate", json={"solver_timeout_seconds": "not_an_integer"})
    assert response.status_code == 422

