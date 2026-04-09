import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const json = (r: Response) => r.json();

export function useImports(search = '') {
  return useQuery({
    queryKey: ['imports', search],
    queryFn: () => fetch(`/api/imports?search=${encodeURIComponent(search)}`).then(json),
  });
}

export function useCreateImport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, string>) =>
      fetch('/api/imports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['imports'] });
      qc.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useUpdateImport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, string> }) =>
      fetch(`/api/imports/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['imports'] }),
  });
}

export function useDeleteImport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => fetch(`/api/imports/${id}`, { method: 'DELETE' }).then(json),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['imports'] }),
  });
}
