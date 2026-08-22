import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { ScheduleResponse, ScheduleGenerateRequest, ApiError } from '../types';

export function useSchedule(scheduleId?: string) {
  const queryClient = useQueryClient();

  const scheduleQuery = useQuery<ScheduleResponse, ApiError>({
    queryKey: ['schedule', scheduleId || 'active'],
    queryFn: () => api.getSchedule(scheduleId),
    staleTime: 30 * 1000,
  });

  const generateMutation = useMutation<ScheduleResponse, ApiError, ScheduleGenerateRequest | undefined>({
    mutationFn: (req) => api.generateSchedule(req),
    onSuccess: (newSchedule) => {
      queryClient.setQueryData(['schedule', 'active'], newSchedule);
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['conflicts'] });
    },
  });

  return {
    schedule: scheduleQuery.data,
    isLoading: scheduleQuery.isLoading,
    isError: scheduleQuery.isError,
    error: scheduleQuery.error,
    refetch: scheduleQuery.refetch,
    generateSchedule: generateMutation.mutateAsync,
    isGenerating: generateMutation.isPending,
    generationError: generateMutation.error,
  };
}
