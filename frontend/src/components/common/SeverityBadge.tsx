import React from 'react';
import { ConflictSeverity } from '../../types';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface SeverityBadgeProps {
  severity: ConflictSeverity;
  pulse?: boolean;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, pulse = false }) => {
  if (severity === 'HIGH') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/30 ${
          pulse ? 'animate-pulse' : ''
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        HIGH SEVERITY
      </span>
    );
  }

  if (severity === 'MEDIUM') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">
        <AlertCircle className="w-3.5 h-3.5" />
        MEDIUM SEVERITY
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/30">
      <Info className="w-3.5 h-3.5" />
      LOW SEVERITY
    </span>
  );
};
