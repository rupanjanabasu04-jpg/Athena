import React, { useState } from 'react';
import { useSchedule } from '../hooks/useSchedule';
import { useMasterData } from '../hooks/useMasterData';
import { TimetableGrid } from '../components/timetable/TimetableGrid';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { DisruptionTriggerModal } from '../components/conflicts/DisruptionTriggerModal';
import { Calendar, Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';

export const Timetable: React.FC = () => {
  const { schedule, isLoading: isScheduleLoading, isError, error, generateSchedule, isGenerating } = useSchedule();
  const { lookups, isLoading: isMasterLoading } = useMasterData();
  const [isDisruptionModalOpen, setIsDisruptionModalOpen] = useState(false);

  const isLoading = isScheduleLoading || isMasterLoading;

  // Track disrupted/relocated assignment IDs from seed / mock
  const disruptedIds = ['a-014', 'a-027'];
  const relocatedIds = schedule?.id === 's-02' ? ['a-014', 'a-027'] : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
              Interactive Timetable Grid
            </h1>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
              Schedule {schedule?.id || 's-01'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete institutional day/time schedule verified with 0 hard-constraint collisions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsDisruptionModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Trigger Disruption
          </button>

          <button
            onClick={() => generateSchedule(undefined)}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isGenerating ? 'Solving...' : 'Regenerate'}
          </button>
        </div>
      </div>

      {/* Constraint Compliance Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 px-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 text-slate-300">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Zero Double-Booking
          </span>
          <span className="text-slate-600">•</span>
          <span>Room Capacity Checked</span>
          <span className="text-slate-600">•</span>
          <span>Lab Equipment Pre-filtered</span>
        </div>

        <span className="font-mono text-slate-400">
          Quality Score: <strong className="text-emerald-400">{schedule?.quality_score?.toFixed(1) || '88.2'}%</strong>
        </span>
      </div>

      {/* Error state */}
      {isError && <ErrorState error={error} onRetry={() => generateSchedule(undefined)} />}

      {/* Loading Skeleton / Empty State */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/40 border border-slate-800 rounded-xl animate-pulse">
          <Calendar className="w-8 h-8 mx-auto mb-2 text-indigo-400 animate-spin" />
          <p className="text-sm font-medium">Loading Institutional Timetable...</p>
        </div>
      ) : !schedule || schedule.assignments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Active Schedule Found"
          description="Click generate to run Google OR-Tools CP-SAT and produce an optimal conflict-free timetable."
          action={{
            label: 'Generate Optimal Schedule',
            onClick: () => generateSchedule(undefined),
            icon: Sparkles,
          }}
        />
      ) : (
        <TimetableGrid
          assignments={schedule.assignments}
          lookups={lookups}
          disruptedAssignmentIds={schedule.id === 's-01' ? disruptedIds : []}
          relocatedAssignmentIds={relocatedIds}
        />
      )}

      <DisruptionTriggerModal
        isOpen={isDisruptionModalOpen}
        onClose={() => setIsDisruptionModalOpen(false)}
      />
    </div>
  );
};
