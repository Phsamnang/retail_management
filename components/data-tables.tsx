'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboardCharts } from '@/hooks/use-dashboard';

function getStatusColor(status: string) {
  switch (status) {
    case 'in-stock': case 'completed': case 'Delivered': return 'bg-green-500/20 text-green-400 border-green-500/20';
    case 'low-stock': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20';
    case 'out-of-stock': case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/20';
    case 'pending': case 'Processing': return 'bg-orange-500/20 text-orange-400 border-orange-500/20';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/20';
  }
}

export function ProductsTable() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useDashboardCharts();
  const products = (data?.recentProducts ?? []).filter((p: { name: string; sku: string }) =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-foreground">Recent Products</CardTitle>
            <CardDescription className="text-muted-foreground">Latest products in inventory</CardDescription>
          </div>
        </div>
        <div className="mt-4">
          <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-input text-foreground placeholder:text-muted-foreground border-border" />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-foreground">Product Name</TableHead>
              <TableHead className="text-foreground">SKU</TableHead>
              <TableHead className="text-foreground">Category</TableHead>
              <TableHead className="text-foreground">Stock</TableHead>
              <TableHead className="text-foreground">Price</TableHead>
              <TableHead className="text-foreground">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : products.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No products yet</TableCell></TableRow>
            ) : products.map((p: { id: number; name: string; sku: string; category: string; stock: number; price: number; status: string }) => (
              <TableRow key={p.id} className="border-border hover:bg-sidebar-accent/50">
                <TableCell className="text-foreground font-medium">{p.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm font-mono">{p.sku}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{p.category}</TableCell>
                <TableCell className="text-foreground">{p.stock}</TableCell>
                <TableCell className="text-foreground font-medium">${p.price.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(p.status)}>
                    {p.status === 'in-stock' ? 'In Stock' : p.status === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function OrdersTable() {
  const { data, isLoading } = useDashboardCharts();
  const orders = data?.recentSales ?? [];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Recent Orders</CardTitle>
        <CardDescription className="text-muted-foreground">Latest sales and transactions</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-foreground">Order ID</TableHead>
              <TableHead className="text-foreground">Customer</TableHead>
              <TableHead className="text-foreground">Date</TableHead>
              <TableHead className="text-foreground">Total</TableHead>
              <TableHead className="text-foreground">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : orders.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No orders yet</TableCell></TableRow>
            ) : orders.map((o: { id: number; orderNumber: string; customerName: string; createdAt: string; total: number; status: string }) => (
              <TableRow key={o.id} className="border-border hover:bg-sidebar-accent/50">
                <TableCell className="text-foreground font-medium font-mono">{o.orderNumber}</TableCell>
                <TableCell className="text-muted-foreground">{o.customerName}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{new Date(o.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-foreground font-medium">${o.total.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(o.status)}>
                    {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function CustomersTable() {
  const { data, isLoading } = useDashboardCharts();
  const customers = data?.recentCustomers ?? [];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Recent Customers</CardTitle>
        <CardDescription className="text-muted-foreground">Newly added customer profiles</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-foreground">Name</TableHead>
              <TableHead className="text-foreground">Email</TableHead>
              <TableHead className="text-foreground">Phone</TableHead>
              <TableHead className="text-foreground">Segment</TableHead>
              <TableHead className="text-foreground">Orders</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : customers.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No customers yet</TableCell></TableRow>
            ) : customers.map((c: { id: number; name: string; email: string; phone: string; segment: string; totalPurchases: number }) => (
              <TableRow key={c.id} className="border-border hover:bg-sidebar-accent/50">
                <TableCell className="text-foreground font-medium">{c.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{c.email}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{c.phone}</TableCell>
                <TableCell className="text-muted-foreground text-sm capitalize">{c.segment}</TableCell>
                <TableCell className="text-foreground font-medium">{c.totalPurchases}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
