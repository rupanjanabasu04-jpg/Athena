import React from 'react';
import { Calendar, Cpu, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  onOpenDisruptionModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDisruptionModal }) => {
  const navigate = useNavigate();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-md shadow-indigo-500/20">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight text-slate-100">Athena</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              Control Tower
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Institutional Resource Scheduling & Dynamic Conflict Engine
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Active Schedule Status Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400">Schedule:</span>
          <span className="font-mono font-semibold text-slate-200">ACTIVE (0 Hard Violations)</span>
        </div>

        {/* Action Buttons */}
        {onOpenDisruptionModal && (
          <button
            onClick={onOpenDisruptionModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Simulate Disruption
          </button>
        )}

        <button
          onClick={() => navigate('/timetable')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-200 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-lg transition-colors"
        >
          <Calendar className="w-3.5 h-3.5" />
          View Timetable
        </button>
      </div>
    </header>
  );
};
