import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { RoomUtilization, FacultyUtilization } from '../../types';

interface UtilizationChartProps {
  rooms: RoomUtilization[];
  faculty: FacultyUtilization[];
}

export const UtilizationChart: React.FC<UtilizationChartProps> = ({ rooms, faculty }) => {
  const [activeTab, setActiveTab] = React.useState<'rooms' | 'faculty'>('rooms');

  const data =
    activeTab === 'rooms'
      ? rooms.map((r) => ({
          name: r.name.split(' ')[0],
          fullName: r.name,
          utilization: r.utilization_pct,
        }))
      : faculty.map((f) => ({
          name: f.name.split(' ')[1] || f.name,
          fullName: f.name,
          utilization: f.utilization_pct,
        }));

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-100">Institutional Resource Utilization</h3>
          <p className="text-xs text-slate-400">
            Workload & capacity distribution across physical rooms and instructional faculty
          </p>
        </div>

        <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'rooms'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Rooms & Labs
          </button>
          <button
            onClick={() => setActiveTab('faculty')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'faculty'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Faculty Load
          </button>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              domain={[0, 100]}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              formatter={(val: number) => [`${val.toFixed(1)}%`, 'Utilization']}
              labelFormatter={(_, items) => items[0]?.payload?.fullName || ''}
            />
            <Bar dataKey="utilization" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.utilization >= 75 ? '#818cf8' : '#6366f1'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
