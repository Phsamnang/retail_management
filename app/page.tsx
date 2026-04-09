'use client';

import React from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { DashboardCards } from '@/components/dashboard-cards';
import { SalesChart, InventoryChart } from '@/components/sales-chart';
import { ProductsTable, OrdersTable, CustomersTable } from '@/components/data-tables';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Title */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here&apos;s your business overview.</p>
        </div>

        {/* Summary Cards */}
        <DashboardCards />

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SalesChart />
          <InventoryChart />
        </div>

        {/* Tabs for Tables */}
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="bg-card border-b border-border rounded-none p-0 h-auto">
            <TabsTrigger 
              value="products" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3"
            >
              Products
            </TabsTrigger>
            <TabsTrigger 
              value="orders" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3"
            >
              Orders
            </TabsTrigger>
            <TabsTrigger 
              value="customers" 
              className="bg-transparent text-foreground data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-3"
            >
              Customers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-0">
            <ProductsTable />
          </TabsContent>

          <TabsContent value="orders" className="mt-0">
            <OrdersTable />
          </TabsContent>

          <TabsContent value="customers" className="mt-0">
            <CustomersTable />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
