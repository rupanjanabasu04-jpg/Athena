/**
 * Strict TypeScript types for Athena Frontend
 * Sourced directly from API_CONTRACTS.md and API_SPECIFICATION.md
 */

export type RoomType = 'STANDARD' | 'LAB';
export type DisruptionResourceType = 'ROOM' | 'FACULTY' | 'EQUIPMENT';
export type DisruptionStatus = 'DETECTED' | 'ANALYZED' | 'RESOLVED' | 'APPLIED';
export type ConflictSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';

export interface Course {
  id: string;
  code: string;
  name: string;
  student_group_id: string;
  faculty_id: string;
  sessions_per_week: number;
  duration_minutes: number;
  required_room_type: RoomType;
  required_equipment_ids?: string[];
}

export interface Faculty {
  id: string;
  name: string;
  department: string;
  max_weekly_load: number;
}

export interface Room {
  id: string;
  name: string;
  room_type: RoomType;
  capacity: number;
}

export interface Equipment {
  id: string;
  name: string;
  room_id: string;
}

export interface StudentGroup {
  id: string;
  name: string;
  strength: number;
}

export interface TimeSlot {
  id: string;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
}

export interface Assignment {
  id: string;
  schedule_id: string;
  course_id: string;
  faculty_id: string;
  room_id: string;
  time_slot_id: string;
  frozen?: boolean;
}

export interface ScheduleResponse {
  id: string;
  status: string;
  quality_score: number;
  hard_violations: number;
  solver_duration_ms: number;
  created_at: string;
  assignments: Assignment[];
}

export interface ScheduleGenerateRequest {
  solver_timeout_seconds?: number;
  objective_weights?: {
    faculty_idle?: number;
    room_utilization?: number;
    workload_balance?: number;
  };
}

export interface Disruption {
  id: string;
  resource_type: DisruptionResourceType;
  resource_id: string;
  status: DisruptionStatus;
  triggered_at: string;
}

export interface Conflict {
  id: string;
  disruption_id: string;
  assignment_id: string;
  severity: ConflictSeverity;
}

export interface DisruptionDetectRequest {
  resource_type: DisruptionResourceType;
  resource_id: string;
}

export interface DisruptionDetectResponse {
  disruption: Disruption;
  conflicts: Conflict[];
}

export interface AffectedClass {
  assignment_id: string;
  course_code: string;
}

export interface AffectedFaculty {
  faculty_id: string;
  name: string;
}

export interface AffectedStudentGroup {
  student_group_id: string;
  name: string;
}

export interface AffectedEquipment {
  equipment_id: string;
  name: string;
}

export interface ImpactAnalysis {
  disruption_id: string;
  affected_classes: AffectedClass[];
  affected_faculty: AffectedFaculty[];
  affected_student_groups: AffectedStudentGroup[];
  affected_equipment: AffectedEquipment[];
}

export interface Recommendation {
  id: string;
  disruption_id: string;
  original_assignment_id: string;
  alternative_room_id: string;
  alternative_time_slot_id: string;
  score: number;
  is_recommended: boolean;
  applied?: boolean;
  reasons: string[];
}

export interface ConflictResolveResponse {
  disruption_id: string;
  recommendations: Recommendation[];
}

export interface ConflictApplyRequest {
  recommendation_ids?: string[];
}

export interface ApplyResponse {
  schedule_id: string;
  applied: string[];
  moved_assignments: number;
  preserved_assignments: number;
  hard_violations: number;
  quality_score: number;
}

export interface RoomUtilization {
  room_id: string;
  name: string;
  utilization_pct: number;
}

export interface FacultyUtilization {
  faculty_id: string;
  name: string;
  utilization_pct: number;
}

export interface EquipmentUtilization {
  equipment_id: string;
  name: string;
  utilization_pct: number;
}

export interface ResourcesResponse {
  rooms: RoomUtilization[];
  faculty: FacultyUtilization[];
  equipment: EquipmentUtilization[];
}

export interface AnalyticsResponse {
  schedule_id: string;
  quality_score: number;
  resource_utilization: {
    rooms: number;
    faculty: number;
    equipment: number;
  };
  constraint_stats: {
    hard_violations: number;
    soft_penalty: number;
  };
  moved_classes: number;
  disruption_score: number;
  before?: {
    quality_score: number;
  };
  after?: {
    quality_score: number;
  };
}

export interface ApiError {
  error: string;
  message: string;
  reasons?: string[];
}

export interface ListResponse<T> {
  items: T[];
  count: number;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}
