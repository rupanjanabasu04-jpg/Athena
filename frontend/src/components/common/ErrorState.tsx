import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';
import { ApiError } from '../../types';

interface ErrorStateProps {
  error?: ApiError | Error | null;
  onRetry?: () => void;
  title?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  error,
  onRetry,
  title = 'Operation Encountered an Error',
}) => {
  let errorCode = 'ERROR';
  let errorMessage = 'An unexpected error occurred while processing the request.';
  let reasons: string[] | undefined;

  if (error) {
    if ('error' in error && typeof error.error === 'string') {
      errorCode = error.error;
    }
    if ('message' in error && typeof error.message === 'string') {
      errorMessage = error.message;
    }
    if ('reasons' in error && Array.isArray(error.reasons)) {
      reasons = error.reasons;
    }
  }

  return (
    <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-6 my-6">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-rose-500/20 text-rose-400 rounded-xl flex-shrink-0">
          <AlertOctagon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-rose-200">{title}</h3>
            {errorCode && (
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {errorCode}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300 mt-1">{errorMessage}</p>

          {reasons && reasons.length > 0 && (
            <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Identified Constraint Infeasibilities:
              </h4>
              <ul className="space-y-1.5 text-xs text-rose-300 font-mono">
                {reasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-500">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
