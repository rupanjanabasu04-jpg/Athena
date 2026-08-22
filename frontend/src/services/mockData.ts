import {
  Course,
  Faculty,
  Room,
  Equipment,
  StudentGroup,
  TimeSlot,
  ScheduleResponse,
  Disruption,
  Conflict,
  ImpactAnalysis,
  Recommendation,
  ResourcesResponse,
  AnalyticsResponse,
  Assignment,
} from '../types';

export const mockFaculty: Faculty[] = [
  { id: 'f-01', name: 'Dr. Alice Sharma', department: 'Computer Science', max_weekly_load: 18 },
  { id: 'f-02', name: 'Prof. Rajesh Gupta', department: 'Computer Science', max_weekly_load: 20 },
  { id: 'f-03', name: 'Dr. Meera Rao', department: 'Computer Science', max_weekly_load: 18 },
  { id: 'f-04', name: 'Dr. Vikram Iyer', department: 'Computer Science', max_weekly_load: 16 },
  { id: 'f-05', name: 'Dr. Ananya Sen', department: 'Electronics & Comm.', max_weekly_load: 18 },
  { id: 'f-06', name: 'Prof. David Miller', department: 'Electronics & Comm.', max_weekly_load: 16 },
  { id: 'f-07', name: 'Dr. Sunita Menon', department: 'Mathematics', max_weekly_load: 22 },
  { id: 'f-08', name: 'Prof. Arvind Kumar', department: 'Computer Science', max_weekly_load: 18 },
  { id: 'f-09', name: 'Dr. Priya Nair', department: 'Electronics & Comm.', max_weekly_load: 16 },
  { id: 'f-10', name: 'Prof. Rahul Verma', department: 'Mathematics', max_weekly_load: 20 },
];

export const mockRooms: Room[] = [
  { id: 'r-01', name: 'Room-101', room_type: 'STANDARD', capacity: 60 },
  { id: 'r-02', name: 'Lab-2', room_type: 'LAB', capacity: 40 },
  { id: 'r-03', name: 'Room-102', room_type: 'STANDARD', capacity: 60 },
  { id: 'r-04', name: 'Lab-1', room_type: 'LAB', capacity: 35 },
  { id: 'r-05', name: 'Lab-3', room_type: 'LAB', capacity: 45 },
  { id: 'r-06', name: 'Room-201', room_type: 'STANDARD', capacity: 70 },
];

export const mockEquipment: Equipment[] = [
  { id: 'e-01', name: 'Oscilloscope Set', room_id: 'r-02' },
  { id: 'e-02', name: 'GPU Cluster Terminal', room_id: 'r-04' },
  { id: 'e-03', name: 'Logic Analyzer Array', room_id: 'r-05' },
  { id: 'e-04', name: 'Microcontroller Kit', room_id: 'r-02' },
];

export const mockStudentGroups: StudentGroup[] = [
  { id: 'sg-01', name: 'CSE-2A', strength: 38 },
  { id: 'sg-02', name: 'CSE-2B', strength: 35 },
  { id: 'sg-03', name: 'CSE-3A', strength: 42 },
  { id: 'sg-04', name: 'CSE-3B', strength: 36 },
  { id: 'sg-05', name: 'ECE-2A', strength: 32 },
  { id: 'sg-06', name: 'ECE-3A', strength: 30 },
];

export const mockTimeSlots: TimeSlot[] = [
  // Monday
  { id: 't-01', day_of_week: 'MONDAY', start_time: '09:00', end_time: '10:00' },
  { id: 't-02', day_of_week: 'MONDAY', start_time: '10:00', end_time: '11:00' },
  { id: 't-03', day_of_week: 'MONDAY', start_time: '11:15', end_time: '12:15' },
  { id: 't-04', day_of_week: 'MONDAY', start_time: '13:00', end_time: '14:00' },
  { id: 't-05', day_of_week: 'MONDAY', start_time: '14:00', end_time: '16:00' },

  // Tuesday
  { id: 't-11', day_of_week: 'TUESDAY', start_time: '09:00', end_time: '10:00' },
  { id: 't-12', day_of_week: 'TUESDAY', start_time: '10:00', end_time: '11:00' },
  { id: 't-13', day_of_week: 'TUESDAY', start_time: '11:15', end_time: '12:15' },
  { id: 't-14', day_of_week: 'TUESDAY', start_time: '13:00', end_time: '14:00' },
  { id: 't-15', day_of_week: 'TUESDAY', start_time: '14:00', end_time: '16:00' },

  // Wednesday
  { id: 't-21', day_of_week: 'WEDNESDAY', start_time: '09:00', end_time: '10:00' },
  { id: 't-22', day_of_week: 'WEDNESDAY', start_time: '10:00', end_time: '11:00' },
  { id: 't-23', day_of_week: 'WEDNESDAY', start_time: '11:15', end_time: '12:15' },
  { id: 't-24', day_of_week: 'WEDNESDAY', start_time: '13:00', end_time: '14:00' },
  { id: 't-25', day_of_week: 'WEDNESDAY', start_time: '14:00', end_time: '16:00' },

  // Thursday
  { id: 't-31', day_of_week: 'THURSDAY', start_time: '09:00', end_time: '10:00' },
  { id: 't-32', day_of_week: 'THURSDAY', start_time: '10:00', end_time: '11:00' },
  { id: 't-33', day_of_week: 'THURSDAY', start_time: '11:15', end_time: '12:15' },
  { id: 't-34', day_of_week: 'THURSDAY', start_time: '13:00', end_time: '14:00' },
  { id: 't-35', day_of_week: 'THURSDAY', start_time: '14:00', end_time: '16:00' },

  // Friday
  { id: 't-41', day_of_week: 'FRIDAY', start_time: '09:00', end_time: '10:00' },
  { id: 't-42', day_of_week: 'FRIDAY', start_time: '10:00', end_time: '11:00' },
  { id: 't-43', day_of_week: 'FRIDAY', start_time: '11:15', end_time: '12:15' },
  { id: 't-44', day_of_week: 'FRIDAY', start_time: '13:00', end_time: '14:00' },
  { id: 't-45', day_of_week: 'FRIDAY', start_time: '14:00', end_time: '16:00' },
];

export const mockCourses: Course[] = [
  { id: 'c-001', code: 'CS201', name: 'Data Structures Lab', student_group_id: 'sg-01', faculty_id: 'f-03', sessions_per_week: 3, duration_minutes: 120, required_room_type: 'LAB', required_equipment_ids: ['e-01'] },
  { id: 'c-002', code: 'CS202', name: 'Object Oriented Programming', student_group_id: 'sg-01', faculty_id: 'f-01', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-003', code: 'CS301', name: 'Design & Analysis of Algorithms', student_group_id: 'sg-03', faculty_id: 'f-02', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-004', code: 'CS340', name: 'Database Systems Lab', student_group_id: 'sg-04', faculty_id: 'f-04', sessions_per_week: 3, duration_minutes: 120, required_room_type: 'LAB' },
  { id: 'c-005', code: 'CS402', name: 'Artificial Intelligence', student_group_id: 'sg-03', faculty_id: 'f-08', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-006', code: 'EC201', name: 'Signals & Systems', student_group_id: 'sg-05', faculty_id: 'f-05', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-007', code: 'EC301', name: 'Microprocessor & Microcontrollers Lab', student_group_id: 'sg-06', faculty_id: 'f-06', sessions_per_week: 3, duration_minutes: 120, required_room_type: 'LAB', required_equipment_ids: ['e-04'] },
  { id: 'c-008', code: 'MA201', name: 'Discrete Mathematics', student_group_id: 'sg-02', faculty_id: 'f-07', sessions_per_week: 4, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-009', code: 'MA301', name: 'Probability & Statistics', student_group_id: 'sg-04', faculty_id: 'f-10', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-010', code: 'CS205', name: 'Computer Architecture', student_group_id: 'sg-02', faculty_id: 'f-01', sessions_per_week: 3, duration_minutes: 60, required_room_type: 'STANDARD' },
  { id: 'c-011', code: 'EC204', name: 'Analog Circuits Lab', student_group_id: 'sg-05', faculty_id: 'f-09', sessions_per_week: 2, duration_minutes: 120, required_room_type: 'LAB' },
  { id: 'c-012', code: 'CS410', name: 'Cloud Computing Lab', student_group_id: 'sg-03', faculty_id: 'f-08', sessions_per_week: 2, duration_minutes: 120, required_room_type: 'LAB', required_equipment_ids: ['e-02'] },
];

export const initialAssignments: Assignment[] = [
  // Disrupted assignments in Lab-2
  { id: 'a-014', schedule_id: 's-01', course_id: 'c-001', faculty_id: 'f-03', room_id: 'r-02', time_slot_id: 't-15', frozen: false },
  { id: 'a-027', schedule_id: 's-01', course_id: 'c-004', faculty_id: 'f-04', room_id: 'r-02', time_slot_id: 't-35', frozen: false },

  // Regular preserved assignments across schedule
  { id: 'a-001', schedule_id: 's-01', course_id: 'c-002', faculty_id: 'f-01', room_id: 'r-01', time_slot_id: 't-01', frozen: true },
  { id: 'a-002', schedule_id: 's-01', course_id: 'c-003', faculty_id: 'f-02', room_id: 'r-03', time_slot_id: 't-01', frozen: true },
  { id: 'a-003', schedule_id: 's-01', course_id: 'c-006', faculty_id: 'f-05', room_id: 'r-06', time_slot_id: 't-01', frozen: true },
  { id: 'a-004', schedule_id: 's-01', course_id: 'c-008', faculty_id: 'f-07', room_id: 'r-01', time_slot_id: 't-02', frozen: true },
  { id: 'a-005', schedule_id: 's-01', course_id: 'c-010', faculty_id: 'f-01', room_id: 'r-03', time_slot_id: 't-02', frozen: true },
  { id: 'a-006', schedule_id: 's-01', course_id: 'c-005', faculty_id: 'f-08', room_id: 'r-06', time_slot_id: 't-02', frozen: true },
  { id: 'a-007', schedule_id: 's-01', course_id: 'c-007', faculty_id: 'f-06', room_id: 'r-04', time_slot_id: 't-05', frozen: true },
  { id: 'a-008', schedule_id: 's-01', course_id: 'c-012', faculty_id: 'f-08', room_id: 'r-05', time_slot_id: 't-05', frozen: true },

  // Tuesday
  { id: 'a-009', schedule_id: 's-01', course_id: 'c-002', faculty_id: 'f-01', room_id: 'r-01', time_slot_id: 't-11', frozen: true },
  { id: 'a-010', schedule_id: 's-01', course_id: 'c-003', faculty_id: 'f-02', room_id: 'r-03', time_slot_id: 't-11', frozen: true },
  { id: 'a-011', schedule_id: 's-01', course_id: 'c-009', faculty_id: 'f-10', room_id: 'r-06', time_slot_id: 't-12', frozen: true },
  { id: 'a-012', schedule_id: 's-01', course_id: 'c-008', faculty_id: 'f-07', room_id: 'r-01', time_slot_id: 't-13', frozen: true },
  { id: 'a-013', schedule_id: 's-01', course_id: 'c-006', faculty_id: 'f-05', room_id: 'r-03', time_slot_id: 't-14', frozen: true },

  // Wednesday
  { id: 'a-015', schedule_id: 's-01', course_id: 'c-002', faculty_id: 'f-01', room_id: 'r-01', time_slot_id: 't-21', frozen: true },
  { id: 'a-016', schedule_id: 's-01', course_id: 'c-005', faculty_id: 'f-08', room_id: 'r-06', time_slot_id: 't-21', frozen: true },
  { id: 'a-017', schedule_id: 's-01', course_id: 'c-003', faculty_id: 'f-02', room_id: 'r-03', time_slot_id: 't-22', frozen: true },
  { id: 'a-018', schedule_id: 's-01', course_id: 'c-008', faculty_id: 'f-07', room_id: 'r-01', time_slot_id: 't-23', frozen: true },
  { id: 'a-019', schedule_id: 's-01', course_id: 'c-011', faculty_id: 'f-09', room_id: 'r-04', time_slot_id: 't-25', frozen: true },

  // Thursday
  { id: 'a-020', schedule_id: 's-01', course_id: 'c-010', faculty_id: 'f-01', room_id: 'r-03', time_slot_id: 't-31', frozen: true },
  { id: 'a-021', schedule_id: 's-01', course_id: 'c-009', faculty_id: 'f-10', room_id: 'r-06', time_slot_id: 't-31', frozen: true },
  { id: 'a-022', schedule_id: 's-01', course_id: 'c-006', faculty_id: 'f-05', room_id: 'r-01', time_slot_id: 't-32', frozen: true },
  { id: 'a-023', schedule_id: 's-01', course_id: 'c-008', faculty_id: 'f-07', room_id: 'r-03', time_slot_id: 't-33', frozen: true },
  { id: 'a-024', schedule_id: 's-01', course_id: 'c-005', faculty_id: 'f-08', room_id: 'r-06', time_slot_id: 't-34', frozen: true },

  // Friday
  { id: 'a-028', schedule_id: 's-01', course_id: 'c-010', faculty_id: 'f-01', room_id: 'r-01', time_slot_id: 't-41', frozen: true },
  { id: 'a-029', schedule_id: 's-01', course_id: 'c-003', faculty_id: 'f-02', room_id: 'r-03', time_slot_id: 't-41', frozen: true },
  { id: 'a-030', schedule_id: 's-01', course_id: 'c-009', faculty_id: 'f-10', room_id: 'r-06', time_slot_id: 't-42', frozen: true },
  { id: 'a-031', schedule_id: 's-01', course_id: 'c-007', faculty_id: 'f-06', room_id: 'r-04', time_slot_id: 't-45', frozen: true },
];

export const mockInitialSchedule: ScheduleResponse = {
  id: 's-01',
  status: 'ACTIVE',
  quality_score: 88.2,
  hard_violations: 0,
  solver_duration_ms: 4230,
  created_at: '2026-08-22T09:00:00Z',
  assignments: initialAssignments,
};

export const mockDisruption: Disruption = {
  id: 'd-01',
  resource_type: 'ROOM',
  resource_id: 'r-02',
  status: 'DETECTED',
  triggered_at: '2026-08-22T10:05:00Z',
};

export const mockConflicts: Conflict[] = [
  { id: 'cf-01', disruption_id: 'd-01', assignment_id: 'a-014', severity: 'HIGH' },
  { id: 'cf-02', disruption_id: 'd-01', assignment_id: 'a-027', severity: 'HIGH' },
];

export const mockImpactAnalysis: ImpactAnalysis = {
  disruption_id: 'd-01',
  affected_classes: [
    { assignment_id: 'a-014', course_code: 'CS201' },
    { assignment_id: 'a-027', course_code: 'CS340' },
  ],
  affected_faculty: [
    { faculty_id: 'f-03', name: 'Dr. Meera Rao' },
    { faculty_id: 'f-04', name: 'Dr. Vikram Iyer' },
  ],
  affected_student_groups: [
    { student_group_id: 'sg-01', name: 'CSE-2A' },
    { student_group_id: 'sg-04', name: 'CSE-3B' },
  ],
  affected_equipment: [
    { equipment_id: 'e-01', name: 'Oscilloscope Set' },
  ],
};

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec-01',
    disruption_id: 'd-01',
    original_assignment_id: 'a-014',
    alternative_room_id: 'r-05',
    alternative_time_slot_id: 't-15',
    score: 0.92,
    is_recommended: true,
    applied: false,
    reasons: [
      'Faculty available',
      'Room capacity sufficient',
      'Required equipment available (Logic Analyzer / Oscilloscope equivalent)',
      'No student group conflict',
      'Minimal disruption',
      'Only one existing assignment moved',
    ],
  },
  {
    id: 'rec-02',
    disruption_id: 'd-01',
    original_assignment_id: 'a-014',
    alternative_room_id: 'r-04',
    alternative_time_slot_id: 't-25',
    score: 0.78,
    is_recommended: false,
    applied: false,
    reasons: [
      'Faculty available',
      'Room capacity sufficient',
      'Two existing assignments moved',
    ],
  },
  {
    id: 'rec-03',
    disruption_id: 'd-01',
    original_assignment_id: 'a-027',
    alternative_room_id: 'r-05',
    alternative_time_slot_id: 't-35',
    score: 0.95,
    is_recommended: true,
    applied: false,
    reasons: [
      'Faculty available',
      'Room capacity sufficient (Cap: 45 >= Strength: 36)',
      'Lab hardware verified',
      'Zero collateral moves',
    ],
  },
];

export const mockResources: ResourcesResponse = {
  rooms: [
    { room_id: 'r-01', name: 'Room-101 (Standard)', utilization_pct: 68.0 },
    { room_id: 'r-02', name: 'Lab-2 (Hardware Lab)', utilization_pct: 72.5 },
    { room_id: 'r-03', name: 'Room-102 (Standard)', utilization_pct: 62.5 },
    { room_id: 'r-04', name: 'Lab-1 (AI/Cloud Lab)', utilization_pct: 55.0 },
    { room_id: 'r-05', name: 'Lab-3 (Electronics Lab)', utilization_pct: 60.0 },
    { room_id: 'r-06', name: 'Room-201 (Large Hall)', utilization_pct: 75.0 },
  ],
  faculty: [
    { faculty_id: 'f-01', name: 'Dr. Alice Sharma', utilization_pct: 77.8 },
    { faculty_id: 'f-02', name: 'Prof. Rajesh Gupta', utilization_pct: 65.0 },
    { faculty_id: 'f-03', name: 'Dr. Meera Rao', utilization_pct: 66.7 },
    { faculty_id: 'f-04', name: 'Dr. Vikram Iyer', utilization_pct: 62.5 },
    { faculty_id: 'f-05', name: 'Dr. Ananya Sen', utilization_pct: 66.7 },
    { faculty_id: 'f-06', name: 'Prof. David Miller', utilization_pct: 50.0 },
    { faculty_id: 'f-07', name: 'Dr. Sunita Menon', utilization_pct: 81.8 },
    { faculty_id: 'f-08', name: 'Prof. Arvind Kumar', utilization_pct: 72.2 },
    { faculty_id: 'f-09', name: 'Dr. Priya Nair', utilization_pct: 45.0 },
    { faculty_id: 'f-10', name: 'Prof. Rahul Verma', utilization_pct: 60.0 },
  ],
  equipment: [
    { equipment_id: 'e-01', name: 'Oscilloscope Set', utilization_pct: 40.0 },
    { equipment_id: 'e-02', name: 'GPU Cluster Terminal', utilization_pct: 60.0 },
    { equipment_id: 'e-03', name: 'Logic Analyzer Array', utilization_pct: 35.0 },
    { equipment_id: 'e-04', name: 'Microcontroller Kit', utilization_pct: 50.0 },
  ],
};

export const mockAnalytics: AnalyticsResponse = {
  schedule_id: 's-02',
  quality_score: 91.4,
  resource_utilization: {
    rooms: 68.0,
    faculty: 74.5,
    equipment: 40.0,
  },
  constraint_stats: {
    hard_violations: 0,
    soft_penalty: 12.3,
  },
  moved_classes: 2,
  disruption_score: 0.08,
  before: {
    quality_score: 88.2,
  },
  after: {
    quality_score: 91.4,
  },
};
