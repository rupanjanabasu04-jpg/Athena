import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { ResourcesResponse, ApiError } from '../types';

export function useResources() {
  const resourcesQuery = useQuery<ResourcesResponse, ApiError>({
    queryKey: ['resources'],
    queryFn: () => api.getResources(),
    staleTime: 30 * 1000,
  });

  return {
    resources: resourcesQuery.data,
    isLoading: resourcesQuery.isLoading,
    isError: resourcesQuery.isError,
    error: resourcesQuery.error,
    refetch: resourcesQuery.refetch,
  };
}
