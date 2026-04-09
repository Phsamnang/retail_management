import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const json = (r: Response) => r.json();

export function useClientProducts(search = '', category = '') {
  return useQuery({
    queryKey: ['client-products', search, category],
    queryFn: () =>
      fetch(`/api/client/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`).then(json),
  });
}

export function useClientOrders() {
  return useQuery({
    queryKey: ['client-orders'],
    queryFn: () => fetch('/api/client/orders').then(json),
  });
}

export function useClientProfile() {
  return useQuery({
    queryKey: ['client-profile'],
    queryFn: () => fetch('/api/client/profile').then(json),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; phone: string; address: string }) =>
      fetch('/api/client/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(json),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['client-profile'] }),
  });
}

export function useCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) =>
      fetch('/api/client/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(json),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['client-orders'] }),
  });
}
