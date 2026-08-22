import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Layers,
  AlertTriangle,
  BarChart3,
  GitBranch,
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Timetable', path: '/timetable', icon: Calendar },
  { name: 'Resources', path: '/resources', icon: Layers },
  { name: 'Conflicts', path: '/conflicts', icon: AlertTriangle },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col justify-between p-4 flex-shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3">
            Operations Navigation
          </span>
          <nav className="mt-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Solver Quick Spec Info Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-indigo-400" /> Engine
            </span>
            <span className="font-mono text-[11px] text-slate-300">OR-Tools v9.8</span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Model Type:</span>
              <span className="font-mono text-slate-400">CP-SAT ILP</span>
            </div>
            <div className="flex justify-between">
              <span>Hard Rules:</span>
              <span className="font-mono text-emerald-400">11 (Zero Viol.)</span>
            </div>
            <div className="flex justify-between">
              <span>Resolution:</span>
              <span className="font-mono text-indigo-300">Localized</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex flex-col gap-1 px-3">
        <div className="flex items-center justify-between">
          <span>Athena Platform</span>
          <span className="font-mono text-slate-400">v1.0.0</span>
        </div>
        <span className="text-[10px] text-slate-600">36-Hour Hackathon Build</span>
      </div>
    </aside>
  );
};
