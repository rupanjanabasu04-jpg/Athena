import React from 'react';
import { Recommendation, Room, TimeSlot } from '../../types';
import { Check, Star, MapPin, Clock } from 'lucide-react';

interface AlternativeCardProps {
  recommendation: Recommendation;
  rank: number;
  room?: Room;
  slot?: TimeSlot;
  isSelected?: boolean;
  onSelect?: () => void;
}

export const AlternativeCard: React.FC<AlternativeCardProps> = ({
  recommendation,
  rank,
  room,
  slot,
  isSelected = false,
  onSelect,
}) => {
  const isRec = recommendation.is_recommended;

  return (
    <div
      onClick={onSelect}
      className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
        isRec
          ? 'bg-emerald-950/20 border-emerald-500/50 hover:border-emerald-400 shadow-lg shadow-emerald-950/40'
          : isSelected
          ? 'bg-slate-900 border-indigo-500 shadow-md'
          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Bar with Ranking & Score */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isRec ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider">
              <Star className="w-3.5 h-3.5 fill-emerald-300" />
              Rank #{rank} — Recommended Fix
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wider">
              Alternative Candidate #{rank}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Optimization Score:</span>
          <span
            className={`font-mono text-base font-extrabold px-2 py-0.5 rounded-lg border ${
              isRec
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {(recommendation.score * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Relocation Proposed Target */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-900 text-indigo-400">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] block">Target Room / Lab</span>
            <strong className="text-slate-100 font-mono">
              {room ? `${room.name} (${room.room_type})` : recommendation.alternative_room_id}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-900 text-indigo-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] block">Target Time Slot</span>
            <strong className="text-slate-100 font-mono">
              {slot
                ? `${slot.day_of_week} ${slot.start_time}–${slot.end_time}`
                : recommendation.alternative_time_slot_id}
            </strong>
          </div>
        </div>
      </div>

      {/* Programmatic Explainability Reasons */}
      <div className="mt-4">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
          Solver Constraint & Feasibility Proof:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {recommendation.reasons.map((reason, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg ${
                isRec
                  ? 'bg-emerald-950/40 text-emerald-200 border border-emerald-500/20'
                  : 'bg-slate-950/60 text-slate-300 border border-slate-800'
              }`}
            >
              <Check className={`w-3.5 h-3.5 flex-shrink-0 ${isRec ? 'text-emerald-400' : 'text-indigo-400'}`} />
              <span className="truncate">{reason}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
