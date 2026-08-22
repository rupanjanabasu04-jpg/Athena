import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useConflicts } from '../hooks/useConflicts';
import { useMasterData } from '../hooks/useMasterData';
import { ImpactPanel } from '../components/resolution/ImpactPanel';
import { AlternativeCard } from '../components/resolution/AlternativeCard';
import { RecommendationCard } from '../components/resolution/RecommendationCard';
import { BeforeAfterComparison } from '../components/resolution/BeforeAfterComparison';
import { OptimizationProgress } from '../components/common/OptimizationProgress';
import { ErrorState } from '../components/common/ErrorState';
import { ImpactAnalysis, Recommendation, ApplyResponse } from '../types';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Calendar,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export const Resolution: React.FC = () => {
  const { disruptionId = 'd-01' } = useParams<{ disruptionId: string }>();
  const navigate = useNavigate();

  const {
    analyzeImpact,
    isAnalyzing,
    resolveConflict,
    isResolving,
    applyRecommendation,
    isApplying,
    resolveError,
  } = useConflicts();

  const { lookups } = useMasterData();

  // Workflow Stages: 1: DETECTED -> 2: IMPACT_ANALYZED -> 3: ALTERNATIVES_GENERATED -> 4: APPLIED
  const [stage, setStage] = useState<number>(1);
  const [impactData, setImpactData] = useState<ImpactAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [applyResult, setApplyResult] = useState<ApplyResponse | null>(null);

  // Auto-load initial detected stage or analyze
  const handleAnalyzeImpact = async () => {
    try {
      const data = await analyzeImpact(disruptionId);
      setImpactData(data);
      setStage(2);
    } catch (err) {
      console.error('Impact analysis error:', err);
    }
  };

  const handleGenerateAlternatives = async () => {
    try {
      const data = await resolveConflict(disruptionId);
      setRecommendations(data.recommendations);
      setStage(3);
    } catch (err) {
      console.error('Resolve alternatives error:', err);
    }
  };

  const handleApply = async () => {
    try {
      const recIds = recommendations
        .filter((r) => r.is_recommended)
        .map((r) => r.id);

      const result = await applyRecommendation({
        disruptionId,
        req: { recommendation_ids: recIds },
      });
      setApplyResult(result);
      setStage(4);
    } catch (err) {
      console.error('Apply recommendation error:', err);
    }
  };

  const topRecommendation = recommendations.find((r) => r.is_recommended) || recommendations[0];
  const otherRecommendations = recommendations.filter((r) => r.id !== topRecommendation?.id);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Back Navigation & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/conflicts')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Conflict Operations
        </button>

        <span className="font-mono text-xs text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
          Disruption Tracking ID: <strong className="text-slate-200">{disruptionId}</strong>
        </span>
      </div>

      {/* Dynamic Workflow Progression Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  CRITICAL DISRUPTION
                </span>
                <h1 className="text-xl font-extrabold text-slate-100">
                  Lab-2 (r-02) Hardware Outage Recovery
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Triggered at 10:05 UTC • Resource Type: ROOM • Target ID: r-02
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300">
              Pipeline Stage: <strong className="text-indigo-400">{stage} of 4</strong>
            </span>
          </div>
        </div>

        {/* 4-Stage Step Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
              stage >= 1
                ? 'bg-indigo-600/10 border-indigo-500/40 text-indigo-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600/30 font-mono flex items-center justify-center text-[10px] font-bold">
              1
            </span>
            <span className="font-semibold">Detection</span>
          </div>

          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
              stage >= 2
                ? 'bg-indigo-600/10 border-indigo-500/40 text-indigo-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600/30 font-mono flex items-center justify-center text-[10px] font-bold">
              2
            </span>
            <span className="font-semibold">Impact Analysis</span>
          </div>

          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
              stage >= 3
                ? 'bg-indigo-600/10 border-indigo-500/40 text-indigo-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600/30 font-mono flex items-center justify-center text-[10px] font-bold">
              3
            </span>
            <span className="font-semibold">Re-Optimization</span>
          </div>

          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
              stage >= 4
                ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-600/30 font-mono flex items-center justify-center text-[10px] font-bold">
              4
            </span>
            <span className="font-semibold">Applied & Verified</span>
          </div>
        </div>
      </div>

      {resolveError && <ErrorState error={resolveError} onRetry={handleGenerateAlternatives} />}

      {/* STAGE 1: Prompt to Analyze Impact */}
      {stage === 1 && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100">
            Disruption Registered — Ready for Impact Analysis
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Execute dependency graph traversal across active assignments to calculate the exact blast radius.
          </p>

          <button
            onClick={handleAnalyzeImpact}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20"
          >
            <Sparkles className="w-4 h-4" />
            {isAnalyzing ? 'Traversing Schedule Graph...' : 'Execute Impact Analysis'}
          </button>
        </div>
      )}

      {/* STAGE 2: Impact Panel & Prompt to Re-optimize */}
      {stage === 2 && impactData && (
        <div className="space-y-6">
          <ImpactPanel impact={impactData} />

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Generate Constraint-Optimal Alternatives
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Athena will freeze all 148 unaffected assignments and execute localized CP-SAT re-optimization.
              </p>
            </div>

            <button
              onClick={handleGenerateAlternatives}
              disabled={isResolving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20"
            >
              <Sparkles className="w-4 h-4" />
              {isResolving ? 'Running Solver...' : 'Generate Alternatives (Localized)'}
            </button>
          </div>
        </div>
      )}

      {/* Solver Running Animation */}
      {isResolving && (
        <div className="my-6">
          <OptimizationProgress
            title="Localized CP-SAT Subgraph Solver"
            subtitle="Freezing 148 unaffected variables; optimizing 2 affected class assignments..."
            isLocalized={true}
          />
        </div>
      )}

      {/* STAGE 3: Ranked Recommendations & Apply Step */}
      {stage === 3 && recommendations.length > 0 && (
        <div className="space-y-6">
          {/* Top Recommendation Spotlight */}
          {topRecommendation && (
            <RecommendationCard
              recommendation={topRecommendation}
              room={lookups.roomsMap.get(topRecommendation.alternative_room_id)}
              slot={lookups.slotsMap.get(topRecommendation.alternative_time_slot_id)}
              onApply={handleApply}
              isApplying={isApplying}
            />
          )}

          {/* Alternative Candidates */}
          {otherRecommendations.length > 0 && (
            <div className="space-y-3 pt-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Other Candidate Alternatives Evaluated by Solver:
              </h4>

              <div className="space-y-3">
                {otherRecommendations.map((rec, idx) => (
                  <AlternativeCard
                    key={rec.id}
                    recommendation={rec}
                    rank={idx + 2}
                    room={lookups.roomsMap.get(rec.alternative_room_id)}
                    slot={lookups.slotsMap.get(rec.alternative_time_slot_id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 4: Applied State & Proof Diff */}
      {stage === 4 && applyResult && (
        <div className="space-y-6">
          <BeforeAfterComparison
            result={applyResult}
            coursesMap={lookups.coursesMap}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Schedule Updated Successfully. All affected sessions relocated without collateral violations.
            </div>

            <button
              onClick={() => navigate('/timetable')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              View Updated Timetable Grid
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
