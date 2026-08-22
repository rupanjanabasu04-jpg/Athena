import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DisruptionImpactChartProps {
  preservedCount: number;
  movedCount: number;
}

export const DisruptionImpactChart: React.FC<DisruptionImpactChartProps> = ({
  preservedCount,
  movedCount,
}) => {
  const data = [
    { name: 'Preserved Unaffected Sessions', value: preservedCount, color: '#10b981' },
    { name: 'Relocated Sessions', value: movedCount, color: '#6366f1' },
  ];

  const total = preservedCount + movedCount;
  const preservedPct = total > 0 ? ((preservedCount / total) * 100).toFixed(1) : '100';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-base font-bold text-slate-100">Schedule Stability Metric</h3>
        <p className="text-xs text-slate-400">
          Percentage of institutional timetable preserved during recovery
        </p>
      </div>

      <div className="h-52 w-full relative flex items-center justify-center my-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              formatter={(val: number) => [`${val} sessions`, 'Count']}
            />
            <Pie
              data={data}
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black font-mono text-emerald-400">
            {preservedPct}%
          </span>
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            PRESERVED
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-300">Preserved Unaffected</span>
          </div>
          <span className="font-mono font-bold text-slate-200">{preservedCount} sessions</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span className="text-slate-300">Relocated (Localized)</span>
          </div>
          <span className="font-mono font-bold text-slate-200">{movedCount} sessions</span>
        </div>
      </div>
    </div>
  );
};
