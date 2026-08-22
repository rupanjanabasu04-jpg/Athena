import React, { useState } from 'react';
import { ConflictCard } from '../components/conflicts/ConflictCard';
import { DisruptionTriggerModal } from '../components/conflicts/DisruptionTriggerModal';
import { PlusCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { mockDisruption, mockConflicts } from '../services/mockData';

export const Conflicts: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
              Conflict & Disruption Operations Center
            </h1>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
              1 Active Outage
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Monitor real-world institutional disruptions, isolate affected classes, and execute localized re-optimization
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all shadow-md shadow-rose-600/20"
        >
          <PlusCircle className="w-4 h-4" />
          Simulate Disruption Event
        </button>
      </div>

      {/* Disruption Strategy Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-slate-200 block">Athena Localized Re-optimization</span>
            <span className="text-slate-400">
              Unlike legacy schedulers, Athena freezes unaffected assignments and solves only the disrupted subgraph.
            </span>
          </div>
        </div>

        <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-950 text-indigo-300 border border-slate-800">
          Guaranteed FR-29 Compliance
        </span>
      </div>

      {/* Active Disruptions Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          Active Institutional Disruptions (Priority Attention Required)
        </div>

        <ConflictCard
          disruption={mockDisruption}
          conflicts={mockConflicts}
          resourceName="Lab-2 (r-02) Hardware Outage"
        />
      </div>

      <DisruptionTriggerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
