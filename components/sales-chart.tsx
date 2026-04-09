'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDashboardCharts } from '@/hooks/use-dashboard';

export function SalesChart() {
  const { data, isLoading } = useDashboardCharts();
  const salesTrend = data?.salesTrend ?? [];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Sales Trend</CardTitle>
        <CardDescription className="text-muted-foreground">Monthly orders and revenue</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Loading chart...</p>
          </div>
        ) : salesTrend.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground text-sm">No sales data yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1f26', border: '1px solid #2d3748', borderRadius: '8px' }} labelStyle={{ color: '#e4e7eb' }} />
              <Legend />
              <Line type="monotone" dataKey="orders" stroke="#0ea5e9" strokeWidth={2} dot={{ fill: '#0ea5e9' }} name="Orders" />
              <Line type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} name="Revenue ($)" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function InventoryChart() {
  const { data, isLoading } = useDashboardCharts();
  const inventoryData = data?.inventoryByCategory ?? [];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Inventory by Category</CardTitle>
        <CardDescription className="text-muted-foreground">Stock levels across product categories</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Loading chart...</p>
          </div>
        ) : inventoryData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground text-sm">No inventory data yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={inventoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="category" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1f26', border: '1px solid #2d3748', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="inStock" fill="#10b981" name="In Stock" stackId="a" />
              <Bar dataKey="lowStock" fill="#f59e0b" name="Low Stock" stackId="a" />
              <Bar dataKey="outOfStock" fill="#ef4444" name="Out of Stock" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
