import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Disruption, Conflict } from '../../types';
import { SeverityBadge } from '../common/SeverityBadge';
import { AlertTriangle, ArrowRight, Clock, ShieldAlert } from 'lucide-react';

interface ConflictCardProps {
  disruption: Disruption;
  conflicts?: Conflict[];
  resourceName?: string;
}

export const ConflictCard: React.FC<ConflictCardProps> = ({
  disruption,
  conflicts = [],
  resourceName,
}) => {
  const navigate = useNavigate();

  const isApplied = disruption.status === 'APPLIED';
  const highestSeverity =
    conflicts.find((c) => c.severity === 'HIGH')
      ? 'HIGH'
      : conflicts.find((c) => c.severity === 'MEDIUM')
      ? 'MEDIUM'
      : 'LOW';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DETECTED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'ANALYZED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'RESOLVED':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'APPLIED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div
      className={`p-5 rounded-2xl border transition-all duration-200 shadow-md relative overflow-hidden ${
        isApplied
          ? 'bg-slate-900/60 border-slate-800 opacity-80'
          : 'bg-slate-900/95 border-rose-500/40 hover:border-rose-500/60'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`p-3 rounded-xl ${
              isApplied
                ? 'bg-slate-800 text-slate-400'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100">
                {resourceName || `Resource Outage (${disruption.resource_id})`}
              </h3>
              <span
                className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${getStatusBadge(
                  disruption.status
                )}`}
              >
                {disruption.status}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
              <span className="flex items-center gap-1 font-mono">
                <ShieldAlert className="w-3 h-3 text-slate-500" />
                Type: {disruption.resource_type} • ID: {disruption.resource_id}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                {new Date(disruption.triggered_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SeverityBadge severity={highestSeverity} pulse={!isApplied} />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 text-slate-400">
          <span>
            Violated Assignments:{' '}
            <strong className="text-rose-300 font-mono">{conflicts.length || 2}</strong>
          </span>
          <span>•</span>
          <span>
            Blast Radius: <strong className="text-slate-200">2 Classes, 2 Faculty</strong>
          </span>
        </div>

        <button
          onClick={() => navigate(`/conflicts/${disruption.id}/resolve`)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isApplied
              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm hover:shadow-indigo-500/20'
          }`}
        >
          {isApplied ? 'Review Resolution History' : 'Resolve Disruption'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
