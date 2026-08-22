import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ResourceCardProps {
  id: string;
  name: string;
  type: string;
  utilizationPct: number;
  icon: LucideIcon;
  subtitle?: string;
  detailBadge?: string;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  id,
  name,
  type,
  utilizationPct,
  icon: Icon,
  subtitle,
  detailBadge,
}) => {
  const getProgressColor = (pct: number) => {
    if (pct >= 85) return 'bg-rose-500';
    if (pct >= 70) return 'bg-amber-500';
    return 'bg-indigo-500';
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-all shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-800 text-indigo-400 rounded-lg">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">{name}</h4>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
              <span className="font-mono text-[10px] text-slate-500">{id}</span>
              <span>•</span>
              <span>{type}</span>
            </div>
          </div>
        </div>

        {detailBadge && (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            {detailBadge}
          </span>
        )}
      </div>

      {subtitle && <p className="text-xs text-slate-400 mb-3">{subtitle}</p>}

      {/* Utilization Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-400">Utilization Rate</span>
          <span className="font-bold text-slate-200">{utilizationPct.toFixed(1)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getProgressColor(
              utilizationPct
            )}`}
            style={{ width: `${Math.min(utilizationPct, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
