import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: dashboardApi.getStats,
    staleTime: 1000 * 60 * 5,
  });
}

export function useRecentMembers() {
  return useQuery({
    queryKey: ['dashboard', 'recent-members'],
    queryFn: dashboardApi.getRecentMembers,
    staleTime: 1000 * 60,
  });
}
