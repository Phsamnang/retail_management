'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';
import { useDashboardCharts, useDashboardStats } from '@/hooks/use-dashboard';

const COLORS = ['#0ea5e9', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('6months');
  const [reportType, setReportType] = useState('sales');

  const { data: charts, isLoading: chartsLoading } = useDashboardCharts();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  const salesTrend = charts?.salesTrend ?? [];
  const inventoryData = charts?.inventoryByCategory ?? [];

  // Category data from inventory
  const categoryData = inventoryData.map((cat: { category: string; inStock: number; lowStock: number; outOfStock: number }, i: number) => ({
    name: cat.category,
    value: cat.inStock + cat.lowStock + cat.outOfStock,
    color: COLORS[i % COLORS.length],
  }));

  const isLoading = chartsLoading || statsLoading;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
            <p className="text-muted-foreground mt-1">View detailed business analytics and performance metrics.</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
            <Download size={18} />
            Export Report
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="space-y-2">
              <label className="text-muted-foreground text-sm font-medium">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="w-48 bg-input border-border text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="sales">Sales Performance</SelectItem>
                  <SelectItem value="inventory">Inventory Status</SelectItem>
                  <SelectItem value="customers">Customer Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-muted-foreground text-sm font-medium">Date Range</label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-48 bg-input border-border text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                  <SelectItem value="1year">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: isLoading ? '...' : `$${(stats?.totalRevenue ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
            { label: 'Total Orders', value: isLoading ? '...' : stats?.totalSales ?? 0 },
            { label: 'Total Products', value: isLoading ? '...' : stats?.totalProducts ?? 0 },
            { label: 'Total Customers', value: isLoading ? '...' : stats?.totalCustomers ?? 0 },
          ].map((card) => (
            <div key={card.label} className="bg-card border border-border rounded-lg p-4">
              <p className="text-muted-foreground text-sm font-medium">{card.label}</p>
              <p className="text-2xl font-bold text-foreground mt-2">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Sales & Revenue Trend</h3>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">Loading...</p></div>
            ) : salesTrend.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">No sales data yet</p></div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1f26', border: '1px solid #2d3748', borderRadius: '8px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="orders" stroke="#0ea5e9" strokeWidth={2} name="Orders" />
                  <Line type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} name="Revenue ($)" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Category Pie */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Products by Category</h3>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">Loading...</p></div>
            ) : categoryData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">No data yet</p></div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} dataKey="value">
                    {categoryData.map((_: unknown, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1a1f26', border: '1px solid #2d3748', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Inventory Status */}
          <div className="bg-card border border-border rounded-lg p-4 lg:col-span-2">
            <h3 className="text-lg font-semibold text-foreground mb-4">Inventory Status by Category</h3>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">Loading...</p></div>
            ) : inventoryData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center"><p className="text-muted-foreground text-sm">No inventory data yet</p></div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={inventoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                  <XAxis dataKey="category" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1f26', border: '1px solid #2d3748', borderRadius: '8px' }} />
                  <Legend />
                  <Bar dataKey="inStock" stackId="a" fill="#10b981" name="In Stock" />
                  <Bar dataKey="lowStock" stackId="a" fill="#f59e0b" name="Low Stock" />
                  <Bar dataKey="outOfStock" stackId="a" fill="#ef4444" name="Out of Stock" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
