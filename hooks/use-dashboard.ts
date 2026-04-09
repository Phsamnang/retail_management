import { useQuery } from '@tanstack/react-query';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useDashboardStats() {
  return useQuery({ queryKey: ['dashboard', 'stats'], queryFn: () => fetcher('/api/dashboard/stats') });
}

export function useDashboardCharts() {
  return useQuery({ queryKey: ['dashboard', 'charts'], queryFn: () => fetcher('/api/dashboard/charts') });
}
