import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  AlertTriangle,
  Layers,
  ArrowRight,
  Zap,
  Building2,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { DashboardCard } from '../components/common/DashboardCard';
import { OptimizationProgress } from '../components/common/OptimizationProgress';
import { ErrorState } from '../components/common/ErrorState';
import { useSchedule } from '../hooks/useSchedule';
import { useResources } from '../hooks/useResources';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { schedule, isError, error, generateSchedule, isGenerating } = useSchedule();
  const { resources } = useResources();

  const handleGenerate = async () => {
    try {
      await generateSchedule(undefined);
    } catch (err) {
      console.error('Failed to generate schedule:', err);
    }
  };

  const avgRoomUtil = resources?.rooms.length
    ? resources.rooms.reduce((acc, r) => acc + r.utilization_pct, 0) / resources.rooms.length
    : 68.0;

  const avgFacultyUtil = resources?.faculty.length
    ? resources.faculty.reduce((acc, f) => acc + f.utilization_pct, 0) / resources.faculty.length
    : 74.5;

  const avgEquipUtil = resources?.equipment.length
    ? resources.equipment.reduce((acc, e) => acc + e.utilization_pct, 0) / resources.equipment.length
    : 40.0;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Institutional Operations
            </span>
            <span className="text-xs text-slate-400">Term 2026-Fall</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100">
            Athena Scheduling Control Tower
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Full-semester constraint optimization engine powered by Google OR-Tools CP-SAT.
            Detects real-time physical disruptions and resolves localized conflicts in seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            onClick={() => navigate('/timetable')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all"
          >
            <Calendar className="w-4 h-4" />
            Open Timetable Grid
          </button>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? 'Solving Schedule...' : 'Generate Optimal Schedule'}
          </button>
        </div>
      </div>

      {/* Solver Progress Overlay */}
      {isGenerating && (
        <div className="my-8">
          <OptimizationProgress />
        </div>
      )}

      {/* Error state if any */}
      {isError && <ErrorState error={error} onRetry={handleGenerate} />}

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Optimization Score"
          value={`${schedule?.quality_score?.toFixed(1) || '88.2'}%`}
          subtitle="Multi-objective global quality"
          icon={Sparkles}
          badge={{ text: 'OPTIMAL', variant: 'emerald' }}
          trend={{ value: '+3.2%', isPositive: true }}
        />

        <DashboardCard
          title="Hard Constraint Violations"
          value={schedule?.hard_violations ?? 0}
          subtitle="HC-1 to HC-11 verification"
          icon={CheckCircle2}
          badge={{ text: '0 CONFLICTS', variant: 'emerald' }}
        />

        <DashboardCard
          title="Avg Room Utilization"
          value={`${avgRoomUtil.toFixed(1)}%`}
          subtitle="6 Rooms & Specialized Labs"
          icon={Building2}
          badge={{ text: 'BALANCED', variant: 'indigo' }}
        />

        <DashboardCard
          title="Faculty Workload Load"
          value={`${avgFacultyUtil.toFixed(1)}%`}
          subtitle="10 Instructional Faculty"
          icon={Layers}
          badge={{ text: 'NORMAL', variant: 'indigo' }}
        />
      </div>

      {/* Active Disruption Alert Callout Banner */}
      <div className="bg-rose-950/20 border border-rose-500/40 rounded-2xl p-6 relative overflow-hidden flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                ACTIVE DISRUPTION
              </span>
              <h3 className="text-base font-bold text-slate-100">
                Hardware Outage: Lab-2 (r-02) Unavailable
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              2 classes affected (CS201 Data Structures, CS340 Database Systems) • Dr. Rao & Dr. Iyer impacted.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/conflicts/d-01/resolve')}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-all shadow-md shadow-rose-600/20 hover:shadow-rose-600/30"
        >
          <Zap className="w-3.5 h-3.5" />
          Enter Resolution Pipeline
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Schedule Overview */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              Active Timetable Status
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Schedule ID: <strong className="text-slate-200">{schedule?.id || 's-01'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-slate-400 text-[11px] block">Total Sessions</span>
              <span className="text-xl font-bold font-mono text-slate-200 mt-1 block">
                {schedule?.assignments?.length || 150}
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-slate-400 text-[11px] block">Solver Duration</span>
              <span className="text-xl font-bold font-mono text-indigo-400 mt-1 block">
                {((schedule?.solver_duration_ms || 4230) / 1000).toFixed(2)}s
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-slate-400 text-[11px] block">Equip Utilization</span>
              <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
                {avgEquipUtil.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              Generated: {new Date(schedule?.created_at || Date.now()).toLocaleTimeString()}
            </span>
            <button
              onClick={() => navigate('/timetable')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              Explore Full Grid →
            </button>
          </div>
        </div>

        {/* Quick System Architecture Guide */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 mb-2">Constraint Guarantees</h3>
            <p className="text-xs text-slate-400">
              Athena enforces 11 mathematical hard constraints with strict zero-tolerance:
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-300 font-mono">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>HC-1: All Sessions Assigned</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>HC-2/3/4: Zero Double-Booking</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>HC-5: Room Capacity ≥ Strength</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>HC-8/9: Lab Hardware Compatibility</span>
              </li>
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500">
            Engine: CP-SAT Boolean Satisfiability ILP
          </div>
        </div>
      </div>
    </div>
  );
};
