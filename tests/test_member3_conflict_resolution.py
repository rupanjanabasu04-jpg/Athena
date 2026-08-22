import pytest
from src.services.impact_analysis import ImpactAnalysisService
from src.services.recommendation import RecommendationEngine
from src.services.conflict_resolution import ConflictResolutionService

@pytest.fixture
def sample_schedule():
    return [
        {"class_id": "C101", "room_id": "R1", "faculty_id": "F1", "student_group_id": "SG1", "time_slot": "T1", "equipment_required": ["PROJ"]},
        {"class_id": "C102", "room_id": "R1", "faculty_id": "F2", "student_group_id": "SG2", "time_slot": "T2", "equipment_required": []},
        {"class_id": "C103", "room_id": "LAB1", "faculty_id": "F3", "student_group_id": "SG3", "time_slot": "T1", "equipment_required": ["MICROSCOPE"]},
        {"class_id": "C104", "room_id": "R2", "faculty_id": "F1", "student_group_id": "SG4", "time_slot": "T3", "equipment_required": []},
    ]

# 1. Room disruption
def test_room_disruption(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("ROOM", "R1", "T1")
    assert res["impact_summary"]["affected_classes_count"] == 1
    assert "C101" in res["impact_summary"]["affected_classes"]

# 2. Lab disruption
def test_lab_disruption(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("LAB", "LAB1", "T1")
    assert "C103" in res["impact_summary"]["affected_classes"]

# 3. Faculty disruption
def test_faculty_disruption(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("FACULTY", "F1")
    assert res["impact_summary"]["affected_classes_count"] == 2

# 4. Equipment disruption
def test_equipment_disruption(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("EQUIPMENT", "PROJ")
    assert "C101" in res["impact_summary"]["affected_classes"]

# 5. Single affected class
def test_single_affected_class(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("ROOM", "R1", "T1")
    assert len(res["affected_assignments"]) == 1

# 6. Multiple affected classes
def test_multiple_affected_classes(sample_schedule):
    service = ImpactAnalysisService(sample_schedule)
    res = service.analyze_disruption("FACULTY", "F1")
    assert len(res["affected_assignments"]) == 2

# 7. Alternative room available
def test_alternative_room_available(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1", "R2", "R3"], ["T1", "T2", "T3"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    assert res["status"] == "SUCCESS"
    assert len(res["alternatives"]) > 0

# 8. Alternative time available
def test_alternative_time_available(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1"], ["T1", "T2", "T3", "T4"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    assert res["status"] == "SUCCESS"

# 9. No feasible alternative
def test_no_feasible_alternative(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1"], ["T1"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    assert res["status"] == "NO_FEASIBLE_SOLUTION"

# 10. CRITICAL: Unaffected classes remain unchanged
def test_unaffected_classes_unchanged(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1", "R2", "R3"], ["T1", "T2", "T3"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    assert res["unaffected_classes_preserved"] == 3

# 11. Recommendation ranking
def test_recommendation_ranking(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1", "R2", "R3"], ["T1", "T2", "T3", "T4"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    alts = res["alternatives"]
    assert alts[0]["score"] >= alts[-1]["score"]

# 12. Schema compliance (`is_recommended` key check)
def test_is_recommended_field(sample_schedule):
    engine = ConflictResolutionService(sample_schedule, ["R1", "R2", "R3"], ["T1", "T2", "T3"])
    res = engine.resolve_disruption("ROOM", "R1", "T1")
    top_alt = res["alternatives"][0]
    assert "is_recommended" in top_alt
    assert top_alt["is_recommended"] is True