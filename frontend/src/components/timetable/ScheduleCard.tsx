import React from 'react';
import { Assignment, Course, Faculty, Room, StudentGroup } from '../../types';
import { User, MapPin, Users, AlertTriangle, CheckCircle } from 'lucide-react';

interface ScheduleCardProps {
  assignment: Assignment;
  course?: Course;
  faculty?: Faculty;
  room?: Room;
  group?: StudentGroup;
  isDisrupted?: boolean;
  isRelocated?: boolean;
  onClick?: () => void;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({
  course,
  faculty,
  room,
  group,
  isDisrupted = false,
  isRelocated = false,
  onClick,
}) => {
  const isLab = room?.room_type === 'LAB' || course?.required_room_type === 'LAB';

  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between h-full relative overflow-hidden group ${
        isDisrupted
          ? 'bg-rose-950/40 border-rose-500/60 hover:border-rose-400 shadow-sm shadow-rose-950'
          : isRelocated
          ? 'bg-emerald-950/30 border-emerald-500/60 hover:border-emerald-400 shadow-sm shadow-emerald-950'
          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-sm'
      }`}
    >
      {/* Top Banner with Course Code & Badges */}
      <div>
        <div className="flex items-center justify-between gap-1.5 mb-1.5">
          <span
            className={`font-mono font-bold text-xs tracking-tight ${
              isDisrupted
                ? 'text-rose-300'
                : isRelocated
                ? 'text-emerald-300'
                : 'text-indigo-300'
            }`}
          >
            {course?.code || 'CRS-???'}
          </span>
          <div className="flex items-center gap-1">
            {isLab && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                LAB
              </span>
            )}
            {isDisrupted && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-0.5">
                <AlertTriangle className="w-2.5 h-2.5" />
                OUTAGE
              </span>
            )}
            {isRelocated && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-0.5">
                <CheckCircle className="w-2.5 h-2.5" />
                MOVED
              </span>
            )}
          </div>
        </div>

        <h4 className="text-xs font-semibold text-slate-100 line-clamp-1 group-hover:text-white">
          {course?.name || 'Class Session'}
        </h4>
      </div>

      {/* Details (Faculty, Room, Group) */}
      <div className="mt-3 space-y-1 text-[11px] text-slate-400 border-t border-slate-800/60 pt-2">
        <div className="flex items-center gap-1.5 truncate">
          <User className="w-3 h-3 text-slate-500 flex-shrink-0" />
          <span className="truncate">{faculty?.name || 'Assigned Faculty'}</span>
        </div>

        <div className="flex items-center justify-between gap-1 text-[10px]">
          <span className="flex items-center gap-1 text-slate-300 truncate">
            <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
            <span className="font-mono">{room?.name || 'Room TBA'}</span>
          </span>

          <span className="flex items-center gap-1 text-slate-400 bg-slate-950/60 px-1.5 py-0.5 rounded border border-slate-800">
            <Users className="w-2.5 h-2.5 text-slate-500 flex-shrink-0" />
            <span>{group?.name || 'Group'}</span>
          </span>
        </div>
      </div>
    </div>
  );
};
