import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import {
  DisruptionDetectRequest,
  DisruptionDetectResponse,
  ImpactAnalysis,
  ConflictResolveResponse,
  ConflictApplyRequest,
  ApplyResponse,
  ApiError,
} from '../types';

export function useConflicts() {
  const queryClient = useQueryClient();

  const detectMutation = useMutation<DisruptionDetectResponse, ApiError, DisruptionDetectRequest>({
    mutationFn: (req) => api.detectDisruption(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conflicts'] });
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });

  const analyzeMutation = useMutation<ImpactAnalysis, ApiError, string>({
    mutationFn: (disruptionId) => api.analyzeImpact(disruptionId),
  });

  const resolveMutation = useMutation<ConflictResolveResponse, ApiError, string>({
    mutationFn: (disruptionId) => api.resolveConflict(disruptionId),
  });

  const applyMutation = useMutation<ApplyResponse, ApiError, { disruptionId: string; req?: ConflictApplyRequest }>({
    mutationFn: ({ disruptionId, req }) => api.applyConflictRecommendation(disruptionId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['conflicts'] });
    },
  });

  return {
    detectDisruption: detectMutation.mutateAsync,
    isDetecting: detectMutation.isPending,
    detectError: detectMutation.error,

    analyzeImpact: analyzeMutation.mutateAsync,
    isAnalyzing: analyzeMutation.isPending,
    analyzeError: analyzeMutation.error,

    resolveConflict: resolveMutation.mutateAsync,
    isResolving: resolveMutation.isPending,
    resolveError: resolveMutation.error,

    applyRecommendation: applyMutation.mutateAsync,
    isApplying: applyMutation.isPending,
    applyError: applyMutation.error,
  };
}
