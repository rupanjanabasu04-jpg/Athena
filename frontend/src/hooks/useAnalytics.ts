import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { AnalyticsResponse, ApiError } from '../types';

export function useAnalytics(scheduleId?: string) {
  const analyticsQuery = useQuery<AnalyticsResponse, ApiError>({
    queryKey: ['analytics', scheduleId || 'active'],
    queryFn: () => api.getAnalytics(scheduleId),
    staleTime: 30 * 1000,
  });

  return {
    analytics: analyticsQuery.data,
    isLoading: analyticsQuery.isLoading,
    isError: analyticsQuery.isError,
    error: analyticsQuery.error,
    refetch: analyticsQuery.refetch,
  };
}
