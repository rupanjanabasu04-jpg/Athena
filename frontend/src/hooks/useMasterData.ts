import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { Course, Faculty, Room, Equipment, StudentGroup, TimeSlot } from '../types';

export interface MasterDataLookup {
  coursesMap: Map<string, Course>;
  facultyMap: Map<string, Faculty>;
  roomsMap: Map<string, Room>;
  equipmentMap: Map<string, Equipment>;
  groupsMap: Map<string, StudentGroup>;
  slotsMap: Map<string, TimeSlot>;
}

export function useMasterData() {
  const coursesQuery = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.getCourses(),
    staleTime: 5 * 60 * 1000,
  });

  const facultyQuery = useQuery({
    queryKey: ['faculty'],
    queryFn: () => api.getFaculty(),
    staleTime: 5 * 60 * 1000,
  });

  const roomsQuery = useQuery({
    queryKey: ['rooms'],
    queryFn: () => api.getRooms(),
    staleTime: 5 * 60 * 1000,
  });

  const equipmentQuery = useQuery({
    queryKey: ['equipment'],
    queryFn: () => api.getEquipment(),
    staleTime: 5 * 60 * 1000,
  });

  const groupsQuery = useQuery({
    queryKey: ['student-groups'],
    queryFn: () => api.getStudentGroups(),
    staleTime: 5 * 60 * 1000,
  });

  const slotsQuery = useQuery({
    queryKey: ['time-slots'],
    queryFn: () => api.getTimeSlots(),
    staleTime: 5 * 60 * 1000,
  });

  const isLoading =
    coursesQuery.isLoading ||
    facultyQuery.isLoading ||
    roomsQuery.isLoading ||
    equipmentQuery.isLoading ||
    groupsQuery.isLoading ||
    slotsQuery.isLoading;

  const isError =
    coursesQuery.isError ||
    facultyQuery.isError ||
    roomsQuery.isError ||
    equipmentQuery.isError ||
    groupsQuery.isError ||
    slotsQuery.isError;

  const courses = coursesQuery.data?.items || [];
  const faculty = facultyQuery.data?.items || [];
  const rooms = roomsQuery.data?.items || [];
  const equipment = equipmentQuery.data?.items || [];
  const studentGroups = groupsQuery.data?.items || [];
  const timeSlots = slotsQuery.data?.items || [];

  const lookups: MasterDataLookup = {
    coursesMap: new Map(courses.map((c) => [c.id, c])),
    facultyMap: new Map(faculty.map((f) => [f.id, f])),
    roomsMap: new Map(rooms.map((r) => [r.id, r])),
    equipmentMap: new Map(equipment.map((e) => [e.id, e])),
    groupsMap: new Map(studentGroups.map((g) => [g.id, g])),
    slotsMap: new Map(timeSlots.map((t) => [t.id, t])),
  };

  return {
    isLoading,
    isError,
    courses,
    faculty,
    rooms,
    equipment,
    studentGroups,
    timeSlots,
    lookups,
    refetchAll: () => {
      coursesQuery.refetch();
      facultyQuery.refetch();
      roomsQuery.refetch();
      equipmentQuery.refetch();
      groupsQuery.refetch();
      slotsQuery.refetch();
    },
  };
}
