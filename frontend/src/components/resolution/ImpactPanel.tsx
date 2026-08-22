import React from 'react';
import { ImpactAnalysis } from '../../types';
import { BookOpen, User, Users, Cpu, ShieldAlert } from 'lucide-react';

interface ImpactPanelProps {
  impact: ImpactAnalysis;
}

export const ImpactPanel: React.FC<ImpactPanelProps> = ({ impact }) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-md">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Disruption Impact Analysis</h3>
            <p className="text-xs text-slate-400">
              Precise entity graph traversal identifying affected institutional dependencies
            </p>
          </div>
        </div>
        <span className="font-mono text-xs text-rose-300 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/30 font-semibold">
          {impact.affected_classes.length} Classes Direct Blast Radius
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {/* Affected Classes */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Affected Classes ({impact.affected_classes.length})
          </div>
          <div className="space-y-2">
            {impact.affected_classes.map((cls) => (
              <div
                key={cls.assignment_id}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-xs"
              >
                <span className="font-mono font-bold text-rose-300">{cls.course_code}</span>
                <span className="text-[10px] font-mono text-slate-500">ID: {cls.assignment_id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Affected Faculty */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <User className="w-4 h-4 text-indigo-400" />
            Affected Faculty ({impact.affected_faculty.length})
          </div>
          <div className="space-y-2">
            {impact.affected_faculty.map((f) => (
              <div
                key={f.faculty_id}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-xs"
              >
                <span className="font-semibold text-slate-200 truncate">{f.name}</span>
                <span className="text-[10px] font-mono text-slate-500">{f.faculty_id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Affected Student Groups */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <Users className="w-4 h-4 text-indigo-400" />
            Student Groups ({impact.affected_student_groups.length})
          </div>
          <div className="space-y-2">
            {impact.affected_student_groups.map((g) => (
              <div
                key={g.student_group_id}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-xs"
              >
                <span className="font-semibold text-slate-200">{g.name}</span>
                <span className="text-[10px] font-mono text-slate-500">{g.student_group_id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Affected Equipment */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <Cpu className="w-4 h-4 text-indigo-400" />
            Orphaned Equipment ({impact.affected_equipment.length})
          </div>
          <div className="space-y-2">
            {impact.affected_equipment.length === 0 ? (
              <p className="text-xs text-slate-600 italic">None impacted</p>
            ) : (
              impact.affected_equipment.map((e) => (
                <div
                  key={e.equipment_id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-xs"
                >
                  <span className="font-semibold text-slate-200 truncate">{e.name}</span>
                  <span className="text-[10px] font-mono text-slate-500">{e.equipment_id}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
