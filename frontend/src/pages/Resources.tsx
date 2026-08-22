import React, { useState } from 'react';
import { useResources } from '../hooks/useResources';
import { useMasterData } from '../hooks/useMasterData';
import { ResourceCard } from '../components/resources/ResourceCard';
import { ErrorState } from '../components/common/ErrorState';
import { Building2, User, Cpu, Layers } from 'lucide-react';

export const Resources: React.FC = () => {
  const { resources, isLoading: isResourcesLoading, isError, error, refetch } = useResources();
  const { rooms, faculty, equipment, isLoading: isMasterLoading } = useMasterData();

  const [activeTab, setActiveTab] = useState<'rooms' | 'faculty' | 'equipment'>('rooms');

  const isLoading = isResourcesLoading || isMasterLoading;

  const roomsUtilMap = new Map(resources?.rooms.map((r) => [r.room_id, r.utilization_pct]) || []);
  const facultyUtilMap = new Map(resources?.faculty.map((f) => [f.faculty_id, f.utilization_pct]) || []);
  const equipUtilMap = new Map(resources?.equipment.map((e) => [e.equipment_id, e.utilization_pct]) || []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
            Institutional Resource Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Physical room capacity, instructional faculty teaching load, and specialized laboratory equipment
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex rounded-xl bg-slate-900 p-1 border border-slate-800">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'rooms'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Rooms & Labs ({rooms.length})
          </button>

          <button
            onClick={() => setActiveTab('faculty')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'faculty'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Faculty ({faculty.length})
          </button>

          <button
            onClick={() => setActiveTab('equipment')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'equipment'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Equipment ({equipment.length})
          </button>
        </div>
      </div>

      {isError && <ErrorState error={error} onRetry={() => refetch()} />}

      {isLoading ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/40 border border-slate-800 rounded-xl animate-pulse">
          <Layers className="w-8 h-8 mx-auto mb-2 text-indigo-400 animate-spin" />
          <p className="text-sm font-medium">Loading Resource Utilization Metrics...</p>
        </div>
      ) : (
        <div>
          {/* Rooms Grid */}
          {activeTab === 'rooms' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => {
                const util = roomsUtilMap.get(room.id) ?? 65.0;
                return (
                  <ResourceCard
                    key={room.id}
                    id={room.id}
                    name={room.name}
                    type={room.room_type}
                    utilizationPct={util}
                    icon={Building2}
                    subtitle={`Capacity: ${room.capacity} students • Type: ${room.room_type}`}
                    detailBadge={room.room_type === 'LAB' ? 'SPECIALIZED LAB' : 'CLASSROOM'}
                  />
                );
              })}
            </div>
          )}

          {/* Faculty Grid */}
          {activeTab === 'faculty' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {faculty.map((f) => {
                const util = facultyUtilMap.get(f.id) ?? 70.0;
                return (
                  <ResourceCard
                    key={f.id}
                    id={f.id}
                    name={f.name}
                    type={f.department}
                    utilizationPct={util}
                    icon={User}
                    subtitle={`Department of ${f.department} • Max Weekly Load: ${f.max_weekly_load} hrs`}
                    detailBadge={`${f.max_weekly_load}h MAX`}
                  />
                );
              })}
            </div>
          )}

          {/* Equipment Grid */}
          {activeTab === 'equipment' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {equipment.map((e) => {
                const util = equipUtilMap.get(e.id) ?? 45.0;
                return (
                  <ResourceCard
                    key={e.id}
                    id={e.id}
                    name={e.name}
                    type="Hardware Asset"
                    utilizationPct={util}
                    icon={Cpu}
                    subtitle={`Assigned Location: Room ID ${e.room_id}`}
                    detailBadge={`ROOM ${e.room_id}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
