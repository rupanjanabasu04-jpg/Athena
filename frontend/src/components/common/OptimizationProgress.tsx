import React, { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, Cpu, ShieldCheck, Sparkles, Scale } from 'lucide-react';

interface OptimizationProgressProps {
  title?: string;
  subtitle?: string;
  isLocalized?: boolean;
}

export const OptimizationProgress: React.FC<OptimizationProgressProps> = ({
  title = 'Google OR-Tools CP-SAT Solver Running',
  subtitle = 'Evaluating decision variables and hard/soft constraint bounds...',
  isLocalized = false,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = isLocalized
    ? [
        { label: 'Freezing unaffected assignment variables', icon: ShieldCheck },
        { label: 'Formulating localized CP-SAT sub-model', icon: Cpu },
        { label: 'Executing restricted variable search', icon: Scale },
        { label: 'Ranking candidate recommendations & explainability', icon: Sparkles },
      ]
    : [
        { label: 'Formulating integer programming variables X[c,r,f,t]', icon: Cpu },
        { label: 'Adding hard constraints (HC-1 through HC-11)', icon: ShieldCheck },
        { label: 'Applying multi-objective soft penalties (SC-1..SC-10)', icon: Scale },
        { label: 'Verifying zero-violation schedule optimality', icon: CheckCircle2 },
      ];

  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setElapsedMs(elapsed);
      const stepIndex = Math.min(Math.floor(elapsed / 600), steps.length - 1);
      setCurrentStep(stepIndex);
    }, 50);

    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="bg-slate-900/95 border border-indigo-500/30 rounded-xl p-8 max-w-xl mx-auto shadow-2xl relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-4">
        <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30 flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-100">{title}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-lg font-mono text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Solver Engine: <strong className="text-slate-200">CP-SAT Native</strong>
        </span>
        <span className="text-indigo-300 font-semibold">
          {(elapsedMs / 1000).toFixed(2)}s elapsed
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {steps.map((step, idx) => {
          const StepIcon = step.icon;
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div
              key={idx}
              className={`flex items-center gap-3 text-xs p-2.5 rounded-lg transition-all ${
                isCurrent
                  ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 font-medium'
                  : isDone
                  ? 'text-slate-400 bg-slate-950/40'
                  : 'text-slate-600 opacity-60'
              }`}
            >
              <div className="flex-shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                ) : (
                  <StepIcon className="w-4 h-4 text-slate-600" />
                )}
              </div>
              <span className="truncate">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
