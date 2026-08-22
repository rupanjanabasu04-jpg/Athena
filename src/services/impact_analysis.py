from typing import Dict, List, Any, Set

class ImpactAnalysisService:
    """
    Traces downstream impacts when a disruption occurs and partitions 
    schedule assignments into affected and unaffected sets.
    """
    def __init__(self, schedule_data: List[Dict[str, Any]]):
        self.schedule_data = schedule_data

    def analyze_disruption(self, disruption_type: str, resource_id: str, time_slot: str = None) -> Dict[str, Any]:
        affected_assignments = []
        unaffected_assignments = []

        affected_classes = set()
        affected_faculty = set()
        affected_student_groups = set()
        affected_resources = set()

        for item in self.schedule_data:
            is_affected = False

            if disruption_type in ["ROOM", "LAB"] and item.get("room_id") == resource_id:
                if time_slot is None or item.get("time_slot") == time_slot:
                    is_affected = True
            elif disruption_type == "FACULTY" and item.get("faculty_id") == resource_id:
                if time_slot is None or item.get("time_slot") == time_slot:
                    is_affected = True
            elif disruption_type == "EQUIPMENT" and resource_id in item.get("equipment_required", []):
                if time_slot is None or item.get("time_slot") == time_slot:
                    is_affected = True

            if is_affected:
                affected_assignments.append(item)
                affected_classes.add(item.get("class_id"))
                affected_faculty.add(item.get("faculty_id"))
                affected_student_groups.add(item.get("student_group_id"))
                affected_resources.add(item.get("room_id"))
            else:
                unaffected_assignments.append(item)

        return {
            "disruption": {
                "type": disruption_type,
                "resource_id": resource_id,
                "time_slot": time_slot
            },
            "impact_summary": {
                "affected_classes_count": len(affected_classes),
                "affected_classes": list(affected_classes),
                "affected_faculty": list(affected_faculty),
                "affected_student_groups": list(affected_student_groups),
                "affected_resources": list(affected_resources),
            },
            "affected_assignments": affected_assignments,
            "unaffected_assignments": unaffected_assignments
        }