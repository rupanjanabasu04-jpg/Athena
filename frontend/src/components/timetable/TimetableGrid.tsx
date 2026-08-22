import React, { useState } from 'react';
import { Assignment, DayOfWeek } from '../../types';
import { MasterDataLookup } from '../../hooks/useMasterData';
import { ScheduleCard } from './ScheduleCard';
import { Filter, Calendar, RotateCcw } from 'lucide-react';

interface TimetableGridProps {
  assignments: Assignment[];
  lookups: MasterDataLookup;
  disruptedAssignmentIds?: string[];
  relocatedAssignmentIds?: string[];
}

const DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

const TIME_HEADER_SLOTS = [
  { label: '09:00 – 10:00', slotIds: ['t-01', 't-11', 't-21', 't-31', 't-41'] },
  { label: '10:00 – 11:00', slotIds: ['t-02', 't-12', 't-22', 't-32', 't-42'] },
  { label: '11:15 – 12:15', slotIds: ['t-03', 't-13', 't-23', 't-33', 't-43'] },
  { label: '13:00 – 14:00', slotIds: ['t-04', 't-14', 't-24', 't-34', 't-44'] },
  { label: '14:00 – 16:00 (Lab/Block)', slotIds: ['t-05', 't-15', 't-25', 't-35', 't-45'] },
];

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  assignments,
  lookups,
  disruptedAssignmentIds = [],
  relocatedAssignmentIds = [],
}) => {
  const [selectedDay, setSelectedDay] = useState<string>('ALL');
  const [selectedRoom, setSelectedRoom] = useState<string>('ALL');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('ALL');

  // Filter assignments based on controls
  const filteredAssignments = assignments.filter((assignment) => {
    const slot = lookups.slotsMap.get(assignment.time_slot_id);
    if (selectedDay !== 'ALL' && slot?.day_of_week !== selectedDay) {
      return false;
    }
    if (selectedRoom !== 'ALL' && assignment.room_id !== selectedRoom) {
      return false;
    }
    if (selectedFaculty !== 'ALL' && assignment.faculty_id !== selectedFaculty) {
      return false;
    }
    if (selectedGroup !== 'ALL') {
      const course = lookups.coursesMap.get(assignment.course_id);
      if (course?.student_group_id !== selectedGroup) {
        return false;
      }
    }
    return true;
  });

  const activeDays = selectedDay === 'ALL' ? DAYS : [selectedDay as DayOfWeek];

  const resetFilters = () => {
    setSelectedDay('ALL');
    setSelectedRoom('ALL');
    setSelectedGroup('ALL');
    setSelectedFaculty('ALL');
  };

  return (
    <div className="space-y-4">
      {/* Filter Control Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            Filters:
          </div>

          {/* Day Filter */}
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Days (Mon–Fri)</option>
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>

          {/* Room Filter */}
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Rooms & Labs</option>
            {Array.from(lookups.roomsMap.values()).map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.room_type})
              </option>
            ))}
          </select>

          {/* Student Group Filter */}
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Student Groups</option>
            {Array.from(lookups.groupsMap.values()).map((group) => (
              <option key={group.id} value={group.id}>
                {group.name} (Strength: {group.strength})
              </option>
            ))}
          </select>

          {/* Faculty Filter */}
          <select
            value={selectedFaculty}
            onChange={(e) => setSelectedFaculty(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Faculty</option>
            {Array.from(lookups.facultyMap.values()).map((faculty) => (
              <option key={faculty.id} value={faculty.id}>
                {faculty.name} ({faculty.department})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono">
            Showing <strong className="text-slate-200">{filteredAssignments.length}</strong> of{' '}
            {assignments.length} sessions
          </span>

          {(selectedDay !== 'ALL' ||
            selectedRoom !== 'ALL' ||
            selectedGroup !== 'ALL' ||
            selectedFaculty !== 'ALL') && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 px-2 py-1 rounded-md transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Grid Container */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 shadow-md">
        <div className="min-w-[950px]">
          {/* Header Row (Days) */}
          <div className="grid grid-cols-[130px_repeat(5,1fr)] border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10">
            <div className="p-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-r border-slate-800 flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              Time / Day
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className={`p-3 text-center text-xs font-bold uppercase tracking-wider border-r border-slate-800 last:border-r-0 ${
                  activeDays.includes(day)
                    ? 'text-indigo-300 bg-indigo-950/20'
                    : 'text-slate-500 opacity-40'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Time Slot Rows */}
          {TIME_HEADER_SLOTS.map((timeHeader, timeIdx) => (
            <div
              key={timeIdx}
              className="grid grid-cols-[130px_repeat(5,1fr)] border-b border-slate-800/80 last:border-b-0 min-h-[140px]"
            >
              {/* Time Label Column */}
              <div className="p-3 bg-slate-900/40 border-r border-slate-800 flex flex-col justify-center items-center text-center">
                <span className="font-mono text-xs font-bold text-slate-300">
                  {timeHeader.label.split(' ')[0]}
                </span>
                <span className="font-mono text-[11px] text-slate-500 mt-0.5">
                  {timeHeader.label.split(' ')[2]}
                </span>
                {timeIdx === 4 && (
                  <span className="mt-1.5 text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    LAB BLOCK
                  </span>
                )}
              </div>

              {/* Day Columns for this Time Slot */}
              {DAYS.map((day) => {
                const daySlotId = timeHeader.slotIds[DAYS.indexOf(day)];
                const slotAssignments = filteredAssignments.filter(
                  (a) => a.time_slot_id === daySlotId
                );

                const isDayActive = activeDays.includes(day);

                return (
                  <div
                    key={day}
                    className={`p-2 border-r border-slate-800/80 last:border-r-0 flex flex-col gap-2 transition-colors ${
                      isDayActive ? 'bg-slate-950/50 hover:bg-slate-900/20' : 'bg-slate-950/20 opacity-30'
                    }`}
                  >
                    {slotAssignments.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-[11px] text-slate-700 font-mono">
                        — Available —
                      </div>
                    ) : (
                      slotAssignments.map((assignment) => {
                        const course = lookups.coursesMap.get(assignment.course_id);
                        const faculty = lookups.facultyMap.get(assignment.faculty_id);
                        const room = lookups.roomsMap.get(assignment.room_id);
                        const group = course ? lookups.groupsMap.get(course.student_group_id) : undefined;
                        const isDisrupted = disruptedAssignmentIds.includes(assignment.id);
                        const isRelocated = relocatedAssignmentIds.includes(assignment.id);

                        return (
                          <ScheduleCard
                            key={assignment.id}
                            assignment={assignment}
                            course={course}
                            faculty={faculty}
                            room={room}
                            group={group}
                            isDisrupted={isDisrupted}
                            isRelocated={isRelocated}
                          />
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
