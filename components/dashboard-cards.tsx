'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Package, AlertCircle, Users, DollarSign, ShoppingCart } from 'lucide-react';
import { useDashboardStats } from '@/hooks/use-dashboard';

function StatCard({ title, value, change, icon, trend = 'neutral' }: {
  title: string;
  value: string | number;
  change?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}) {
  return (
    <Card className="bg-card border-border hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {change && (
          <p className={`text-xs mt-2 ${trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-muted-foreground'}`}>
            {change}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardCards() {
  const { data, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="bg-card border-border animate-pulse">
            <CardHeader className="pb-2"><div className="h-4 bg-muted rounded w-24" /></CardHeader>
            <CardContent><div className="h-8 bg-muted rounded w-16" /></CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Revenue"
        value={`$${(data?.totalRevenue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        change={`${data?.totalSales ?? 0} completed orders`}
        icon={<DollarSign className="h-4 w-4" />}
        trend="up"
      />
      <StatCard
        title="Total Products"
        value={data?.totalProducts ?? 0}
        icon={<Package className="h-4 w-4" />}
        trend="neutral"
      />
      <StatCard
        title="Low / Out of Stock"
        value={data?.lowStockCount ?? 0}
        change="Items needing attention"
        icon={<AlertCircle className="h-4 w-4" />}
        trend={data?.lowStockCount > 0 ? 'down' : 'neutral'}
      />
      <StatCard
        title="Total Customers"
        value={data?.totalCustomers ?? 0}
        icon={<Users className="h-4 w-4" />}
        trend="up"
      />
    </div>
  );
}
