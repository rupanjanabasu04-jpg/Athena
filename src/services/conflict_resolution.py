from typing import Dict, List, Any
from src.services.impact_analysis import ImpactAnalysisService
from src.services.recommendation import RecommendationEngine

class ConflictResolutionService:
    """
    Orchestrates disruption detection, local re-optimization, 
    and candidate scoring/ranking without disturbing unaffected classes.
    """
    def __init__(self, full_schedule: List[Dict[str, Any]], available_rooms: List[str], available_slots: List[str]):
        self.full_schedule = full_schedule
        self.available_rooms = available_rooms
        self.available_slots = available_slots

    def resolve_disruption(self, disruption_type: str, resource_id: str, time_slot: str = None) -> Dict[str, Any]:
        impact_service = ImpactAnalysisService(self.full_schedule)
        analysis = impact_service.analyze_disruption(disruption_type, resource_id, time_slot)

        affected = analysis["affected_assignments"]
        unaffected = analysis["unaffected_assignments"]

        if not affected:
            return {
                "status": "NO_DISRUPTION",
                "message": "No classes were affected by this event.",
                "alternatives": []
            }

        alternatives = []
        
        # Strategy 1: Find alternative room at same time slot
        for item in affected:
            used_rooms = {x["room_id"] for x in self.full_schedule if x["time_slot"] == item["time_slot"]}
            valid_rooms = [r for r in self.available_rooms if r not in used_rooms and r != resource_id]
            
            if valid_rooms:
                alternatives.append({
                    "alternative_id": "ALT_ROOM_SWAP",
                    "changes": [{
                        "class_id": item["class_id"],
                        "room_id": valid_rooms[0],
                        "time_slot": item["time_slot"]
                    }]
                })

        # Strategy 2: Find alternative time slot
        for item in affected:
            used_slots = {x["time_slot"] for x in self.full_schedule if x["faculty_id"] == item["faculty_id"]}
            valid_slots = [s for s in self.available_slots if s not in used_slots and s != item["time_slot"]]
            
            for s in valid_slots:
                occupied_rooms_at_s = {x["room_id"] for x in self.full_schedule if x["time_slot"] == s}
                valid_rooms_at_s = [r for r in self.available_rooms if r not in occupied_rooms_at_s]
                
                if valid_rooms_at_s:
                    alternatives.append({
                        "alternative_id": "ALT_TIME_SHIFT",
                        "changes": [{
                            "class_id": item["class_id"],
                            "room_id": valid_rooms_at_s[0],
                            "time_slot": s
                        }]
                    })
                    break

        if not alternatives:
            return {
                "status": "NO_FEASIBLE_SOLUTION",
                "message": "No valid alternatives satisfy all hard constraints.",
                "alternatives": [],
                "unaffected_classes_count": len(unaffected)
            }

        rec_engine = RecommendationEngine()
        ranked = rec_engine.rank_alternatives(alternatives, affected)

        return {
            "status": "SUCCESS",
            "impact_analysis": analysis["impact_summary"],
            "unaffected_classes_preserved": len(unaffected),
            "alternatives": ranked
        }