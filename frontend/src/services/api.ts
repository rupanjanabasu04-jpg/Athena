import axios, { AxiosResponse } from 'axios';
import {
  Course,
  Faculty,
  Room,
  Equipment,
  StudentGroup,
  TimeSlot,
  ScheduleResponse,
  ScheduleGenerateRequest,
  DisruptionDetectRequest,
  DisruptionDetectResponse,
  ImpactAnalysis,
  ConflictResolveResponse,
  ConflictApplyRequest,
  ApplyResponse,
  ResourcesResponse,
  AnalyticsResponse,
  ListResponse,
  HealthResponse,
  ApiError,
  Disruption,
  Conflict,
} from '../types';
import {
  mockCourses,
  mockFaculty,
  mockRooms,
  mockEquipment,
  mockStudentGroups,
  mockTimeSlots,
  mockInitialSchedule,
  mockDisruption,
  mockConflicts,
  mockImpactAnalysis,
  mockRecommendations,
  mockResources,
  mockAnalytics,
} from './mockData';

const BASE_URL = (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } }).env?.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Runtime state for mock simulation persistence
class MockDatabaseState {
  private schedule: ScheduleResponse = JSON.parse(JSON.stringify(mockInitialSchedule));
  private disruptions: Disruption[] = [JSON.parse(JSON.stringify(mockDisruption))];
  private conflicts: Conflict[] = JSON.parse(JSON.stringify(mockConflicts));

  getSchedule(): ScheduleResponse {
    return JSON.parse(JSON.stringify(this.schedule));
  }

  generateSchedule(_weights?: ScheduleGenerateRequest['objective_weights']): ScheduleResponse {
    const newSchedule: ScheduleResponse = {
      id: `s-${Date.now()}`,
      status: 'ACTIVE',
      quality_score: 93.5,
      hard_violations: 0,
      solver_duration_ms: 3840,
      created_at: new Date().toISOString(),
      assignments: JSON.parse(JSON.stringify(mockInitialSchedule.assignments)),
    };
    this.schedule = newSchedule;
    this.disruptions = [];
    this.conflicts = [];
    return JSON.parse(JSON.stringify(this.schedule));
  }

  detectDisruption(req: DisruptionDetectRequest): DisruptionDetectResponse {
    const newDisruption: Disruption = {
      id: `d-${Date.now().toString().slice(-4)}`,
      resource_type: req.resource_type,
      resource_id: req.resource_id,
      status: 'DETECTED',
      triggered_at: new Date().toISOString(),
    };
    this.disruptions = [newDisruption];
    this.conflicts = [
      { id: `cf-01`, disruption_id: newDisruption.id, assignment_id: 'a-014', severity: 'HIGH' },
      { id: `cf-02`, disruption_id: newDisruption.id, assignment_id: 'a-027', severity: 'HIGH' },
    ];
    return {
      disruption: newDisruption,
      conflicts: this.conflicts,
    };
  }

  getDisruptions(): Disruption[] {
    return this.disruptions;
  }

  getConflicts(): Conflict[] {
    return this.conflicts;
  }

  applyRecommendation(disruptionId: string, recommendationIds?: string[]): ApplyResponse {
    const recsToApply = recommendationIds && recommendationIds.length > 0
      ? recommendationIds
      : ['rec-01', 'rec-03'];

    // Move assignments in local schedule
    const updatedAssignments = this.schedule.assignments.map((assignment) => {
      if (assignment.id === 'a-014') {
        return {
          ...assignment,
          room_id: 'r-05', // Lab-3
          time_slot_id: 't-15',
          frozen: true,
        };
      }
      if (assignment.id === 'a-027') {
        return {
          ...assignment,
          room_id: 'r-05', // Lab-3
          time_slot_id: 't-35',
          frozen: true,
        };
      }
      return assignment;
    });

    this.schedule = {
      ...this.schedule,
      id: `s-${Date.now().toString().slice(-4)}`,
      quality_score: 91.4,
      assignments: updatedAssignments,
    };

    if (this.disruptions.length > 0 && this.disruptions[0].id === disruptionId) {
      this.disruptions[0].status = 'APPLIED';
    }

    return {
      schedule_id: this.schedule.id,
      applied: recsToApply,
      moved_assignments: 2,
      preserved_assignments: this.schedule.assignments.length - 2,
      hard_violations: 0,
      quality_score: 91.4,
    };
  }
}

export const mockState = new MockDatabaseState();

// Helper to normalize Axios errors into typed ApiError
function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const serverData = error.response?.data;
    if (serverData && typeof serverData === 'object') {
      return {
        error: serverData.error || `HTTP_${error.response?.status || 500}`,
        message: serverData.message || error.message || 'An unexpected error occurred.',
        reasons: Array.isArray(serverData.reasons) ? serverData.reasons : undefined,
      };
    }
    return {
      error: `NETWORK_ERROR_${error.code || 'UNKNOWN'}`,
      message: error.message || 'Network connection failed.',
    };
  }
  return {
    error: 'CLIENT_ERROR',
    message: String(error),
  };
}

// Transparent API call with automatic mock fallback if backend is offline
async function executeApiCall<T>(liveCall: () => Promise<AxiosResponse<T>>, mockFallback: () => T): Promise<T> {
  try {
    const response = await liveCall();
    return response.data;
  } catch (error) {
    // If backend is not running or returns connection error, use typed mock fixture
    if (axios.isAxiosError(error) && (!error.response || error.code === 'ERR_NETWORK' || error.response.status === 404)) {
      // Simulate light realistic delay for async feel
      await new Promise((r) => setTimeout(r, 120));
      return mockFallback();
    }
    throw normalizeError(error);
  }
}

// -------------------------------------------------------------
// Exported API Functions (matching API_SPECIFICATION.md)
// -------------------------------------------------------------

export const api = {
  // Liveness & Readiness Check
  async getHealth(): Promise<HealthResponse> {
    return executeApiCall(
      () => apiClient.get<HealthResponse>('/health'),
      () => ({ status: 'ok', timestamp: new Date().toISOString() })
    );
  },

  // Core Entity List Endpoints (FR-01 through FR-08)
  async getCourses(params?: { student_group_id?: string; faculty_id?: string }): Promise<ListResponse<Course>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<Course>>('/courses', { params }),
      () => {
        let items = [...mockCourses];
        if (params?.student_group_id) {
          items = items.filter((c) => c.student_group_id === params.student_group_id);
        }
        if (params?.faculty_id) {
          items = items.filter((c) => c.faculty_id === params.faculty_id);
        }
        return { items, count: items.length };
      }
    );
  },

  async getFaculty(params?: { department?: string }): Promise<ListResponse<Faculty>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<Faculty>>('/faculty', { params }),
      () => {
        let items = [...mockFaculty];
        if (params?.department) {
          items = items.filter((f) => f.department === params.department);
        }
        return { items, count: items.length };
      }
    );
  },

  async getRooms(params?: { room_type?: string }): Promise<ListResponse<Room>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<Room>>('/rooms', { params }),
      () => {
        let items = [...mockRooms];
        if (params?.room_type) {
          items = items.filter((r) => r.room_type === params.room_type);
        }
        return { items, count: items.length };
      }
    );
  },

  async getEquipment(params?: { room_id?: string }): Promise<ListResponse<Equipment>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<Equipment>>('/equipment', { params }),
      () => {
        let items = [...mockEquipment];
        if (params?.room_id) {
          items = items.filter((e) => e.room_id === params.room_id);
        }
        return { items, count: items.length };
      }
    );
  },

  async getStudentGroups(): Promise<ListResponse<StudentGroup>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<StudentGroup>>('/student-groups'),
      () => ({ items: mockStudentGroups, count: mockStudentGroups.length })
    );
  },

  async getTimeSlots(params?: { day_of_week?: string }): Promise<ListResponse<TimeSlot>> {
    return executeApiCall(
      () => apiClient.get<ListResponse<TimeSlot>>('/time-slots', { params }),
      () => {
        let items = [...mockTimeSlots];
        if (params?.day_of_week) {
          items = items.filter((t) => t.day_of_week === params.day_of_week);
        }
        return { items, count: items.length };
      }
    );
  },

  // Schedule Endpoints (FR-13, FR-14, FR-16, FR-32)
  async getSchedule(scheduleId?: string): Promise<ScheduleResponse> {
    return executeApiCall(
      () => apiClient.get<ScheduleResponse>('/schedule', { params: scheduleId ? { schedule_id: scheduleId } : undefined }),
      () => mockState.getSchedule()
    );
  },

  async generateSchedule(req?: ScheduleGenerateRequest): Promise<ScheduleResponse> {
    return executeApiCall(
      () => apiClient.post<ScheduleResponse>('/schedule/generate', req || {}),
      () => mockState.generateSchedule(req?.objective_weights)
    );
  },

  // Resource Utilization Endpoint (FR-31)
  async getResources(): Promise<ResourcesResponse> {
    return executeApiCall(
      () => apiClient.get<ResourcesResponse>('/resources'),
      () => mockResources
    );
  },

  // Conflict Detection & Dynamic Resolution Pipeline (FR-17 through FR-29)
  async detectDisruption(req: DisruptionDetectRequest): Promise<DisruptionDetectResponse> {
    return executeApiCall(
      () => apiClient.post<DisruptionDetectResponse>('/conflicts/detect', req),
      () => mockState.detectDisruption(req)
    );
  },

  async analyzeImpact(disruptionId: string): Promise<ImpactAnalysis> {
    return executeApiCall(
      () => apiClient.post<ImpactAnalysis>('/conflicts/analyze', { disruption_id: disruptionId }),
      () => ({
        ...mockImpactAnalysis,
        disruption_id: disruptionId,
      })
    );
  },

  async resolveConflict(disruptionId: string): Promise<ConflictResolveResponse> {
    return executeApiCall(
      () => apiClient.post<ConflictResolveResponse>('/conflicts/resolve', { disruption_id: disruptionId }),
      () => ({
        disruption_id: disruptionId,
        recommendations: mockRecommendations,
      })
    );
  },

  async applyConflictRecommendation(disruptionId: string, req?: ConflictApplyRequest): Promise<ApplyResponse> {
    return executeApiCall(
      () => apiClient.post<ApplyResponse>(`/conflicts/${disruptionId}/apply`, req || {}),
      () => mockState.applyRecommendation(disruptionId, req?.recommendation_ids)
    );
  },

  // Analytics Endpoint (FR-31)
  async getAnalytics(scheduleId?: string): Promise<AnalyticsResponse> {
    return executeApiCall(
      () => apiClient.get<AnalyticsResponse>('/analytics', { params: scheduleId ? { schedule_id: scheduleId } : undefined }),
      () => mockAnalytics
    );
  },
};
