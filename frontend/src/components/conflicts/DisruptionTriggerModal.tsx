import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, X, Zap, Building2, User, Cpu } from 'lucide-react';
import { useConflicts } from '../../hooks/useConflicts';
import { DisruptionResourceType } from '../../types';

interface DisruptionTriggerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisruptionTriggerModal: React.FC<DisruptionTriggerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { detectDisruption, isDetecting } = useConflicts();

  const [resourceType, setResourceType] = useState<DisruptionResourceType>('ROOM');
  const [resourceId, setResourceId] = useState<string>('r-02'); // Default to Lab-2 per DEMO_SCRIPT.md

  if (!isOpen) return null;

  const handleSimulate = async () => {
    try {
      const res = await detectDisruption({
        resource_type: resourceType,
        resource_id: resourceId,
      });
      onClose();
      navigate(`/conflicts/${res.disruption.id}/resolve`);
    } catch (err) {
      console.error('Failed to trigger disruption:', err);
    }
  };

  const handleQuickDemoSelect = (type: DisruptionResourceType, id: string) => {
    setResourceType(type);
    setResourceId(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Simulate Resource Disruption</h3>
            <p className="text-xs text-slate-400">
              Inject real-world failure events to trigger localized re-optimization
            </p>
          </div>
        </div>

        {/* Quick Demo Presets */}
        <div className="mt-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Curated Demo Scenarios (DEMO_SCRIPT.md)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            <button
              onClick={() => handleQuickDemoSelect('ROOM', 'r-02')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                resourceType === 'ROOM' && resourceId === 'r-02'
                  ? 'bg-rose-950/40 border-rose-500/60 ring-1 ring-rose-500/50'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-rose-300">Lab-2 Hardware Outage</span>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 font-bold px-1.5 py-0.5 rounded">
                  DEMO P0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Room r-02 goes offline (2 classes, 1 faculty, Oscilloscope affected)
              </p>
            </button>

            <button
              onClick={() => handleQuickDemoSelect('FACULTY', 'f-03')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                resourceType === 'FACULTY' && resourceId === 'f-03'
                  ? 'bg-rose-950/40 border-rose-500/60 ring-1 ring-rose-500/50'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-rose-300">Faculty Emergency</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 font-bold px-1.5 py-0.5 rounded">
                  BACKUP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Dr. Meera Rao suddenly unavailable for scheduled lectures
              </p>
            </button>
          </div>
        </div>

        {/* Custom Resource Form */}
        <div className="mt-5 space-y-3 pt-4 border-t border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Resource Domain
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setResourceType('ROOM');
                  setResourceId('r-02');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition-all ${
                  resourceType === 'ROOM'
                    ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" /> Room / Lab
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourceType('FACULTY');
                  setResourceId('f-03');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition-all ${
                  resourceType === 'FACULTY'
                    ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" /> Faculty
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourceType('EQUIPMENT');
                  setResourceId('e-01');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition-all ${
                  resourceType === 'EQUIPMENT'
                    ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" /> Equipment
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Specific Target Resource ID
            </label>
            <input
              type="text"
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
              placeholder="e.g. r-02, f-03, e-01"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDetecting || !resourceId}
            onClick={handleSimulate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-lg shadow-sm hover:shadow-rose-600/20 transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            {isDetecting ? 'Detecting Conflict...' : 'Trigger Disruption & Analyze'}
          </button>
        </div>
      </div>
    </div>
  );
};
