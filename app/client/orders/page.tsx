'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useClientOrders } from '@/hooks/use-client';

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'completed': case 'delivered':
      return 'bg-green-500/10 text-green-400 border-green-500/30';
    case 'pending':
      return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    case 'cancelled':
      return 'bg-red-500/10 text-red-400 border-red-500/30';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

export default function OrdersPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { data: orders, isLoading } = useClientOrders();

  if (status === 'loading' || isLoading) {
    return (
      <>
        <ClientNavbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  if (!session) {
    router.push('/client/login');
    return null;
  }

  const orderList = orders ?? [];

  return (
    <>
      <ClientNavbar />
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-2">My Orders</h1>
            <p className="text-muted-foreground">Track and manage your orders</p>
          </div>

          {orderList.length > 0 ? (
            <div className="space-y-4">
              {orderList.map((order: { id: number; orderNumber: string; createdAt: string; status: string; total: number; _count?: { items: number } }) => (
                <div key={order.id} className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Order Number</p>
                      <p className="font-mono font-semibold text-foreground">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Date</p>
                      <p className="font-semibold text-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Items</p>
                      <p className="font-semibold text-foreground">{order._count?.items ?? '-'} item{(order._count?.items ?? 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total</p>
                      <p className="text-lg font-bold text-primary">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-foreground mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">Start shopping to place your first order</p>
              <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/client/products">Browse Products</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
