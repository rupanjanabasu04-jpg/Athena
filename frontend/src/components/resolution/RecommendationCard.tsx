import React from 'react';
import { Recommendation, Room, TimeSlot } from '../../types';
import { AlternativeCard } from './AlternativeCard';
import { CheckCircle2, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';

interface RecommendationCardProps {
  recommendation: Recommendation;
  room?: Room;
  slot?: TimeSlot;
  onApply: () => void;
  isApplying?: boolean;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  room,
  slot,
  onApply,
  isApplying = false,
}) => {
  return (
    <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/60 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-100">
                Optimal Localized Recovery Proposed
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% HARD COMPLIANT
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Localized re-optimization completed. Only affected sessions will be relocated; unaffected classes remain frozen.
            </p>
          </div>
        </div>

        <button
          onClick={onApply}
          disabled={isApplying}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
        >
          {isApplying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
              Applying Fix to Schedule...
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              Apply Recommendation
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </>
          )}
        </button>
      </div>

      {/* Alternative Card Embed */}
      <div className="mt-5">
        <AlternativeCard
          recommendation={recommendation}
          rank={1}
          room={room}
          slot={slot}
        />
      </div>
    </div>
  );
};
