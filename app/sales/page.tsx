'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { ManageSaleModal } from '@/components/manage-sale-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ConfirmDialog } from '@/components/modals';
import { Plus, Eye, Trash2, Search, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SaleItem {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface SalesRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  items: SaleItem[];
  total: number;
  tax: number;
  date: string;
  status: 'pending' | 'completed' | 'cancelled';
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'overdue';
}

export default function SalesPage() {
  const [sales, setSales] = useState<SalesRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isManageSaleOpen, setIsManageSaleOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SalesRecord | null>(null);
  const [saleToDelete, setSaleToDelete] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSales = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/sales?search=${encodeURIComponent(searchTerm)}`);
    const data = await res.json();
    setSales(data);
    setLoading(false);
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(fetchSales, 300);
    return () => clearTimeout(timer);
  }, [fetchSales]);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'completed': 'bg-green-500/20 text-green-400 border-green-500/30',
      'pending': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'cancelled': 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return statusClasses[status as keyof typeof statusClasses] || statusClasses['pending'];
  };

  const confirmDelete = async () => {
    if (saleToDelete == null) return;
    await fetch(`/api/sales/${saleToDelete}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setSaleToDelete(null);
    fetchSales();
  };

  const handleSaveNewSale = async (saleData: {
    customer: string;
    customerId?: string;
    items: { productId: string; productName: string; quantity: number; unitPrice: number; total: number }[];
    paymentMethod: string;
    notes: string;
    subtotal: number;
    tax: number;
    total: number;
  }) => {
    await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData),
    });
    setIsManageSaleOpen(false);
    fetchSales();
  };

  const completedSales = sales.filter(s => s.status === 'completed');
  const totalRevenue = completedSales.reduce((sum, s) => sum + s.total, 0);
  const averageOrderValue = completedSales.length ? totalRevenue / completedSales.length : 0;
  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.date.startsWith(today)).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sales Management</h1>
            <p className="text-muted-foreground mt-1">Manage orders, invoices, and sales history.</p>
          </div>
          <Button
            onClick={() => setIsManageSaleOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2"
          >
            <Plus size={18} />
            New Sale
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Revenue</p>
                <p className="text-2xl font-bold text-foreground mt-2">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              <DollarSign className="text-primary/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Orders</p>
                <p className="text-2xl font-bold text-foreground mt-2">{sales.length}</p>
              </div>
              <ShoppingCart className="text-accent/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Average Order</p>
                <p className="text-2xl font-bold text-foreground mt-2">${averageOrderValue.toFixed(2)}</p>
              </div>
              <TrendingUp className="text-primary/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Today&apos;s Sales</p>
                <p className="text-2xl font-bold text-foreground mt-2">{todaySales}</p>
              </div>
              <ShoppingCart className="text-green-500/40" size={32} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search by order number or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-input border-border text-foreground"
              />
            </div>
          </div>

          <div className="border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto overflow-y-auto max-h-96">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-foreground">ID</TableHead>
                    <TableHead className="text-foreground">Order #</TableHead>
                    <TableHead className="text-foreground">Customer</TableHead>
                    <TableHead className="text-foreground text-right">Items</TableHead>
                    <TableHead className="text-foreground text-right">Subtotal</TableHead>
                    <TableHead className="text-foreground text-right">Tax</TableHead>
                    <TableHead className="text-foreground text-right">Total</TableHead>
                    <TableHead className="text-foreground">Payment</TableHead>
                    <TableHead className="text-foreground">Pay Status</TableHead>
                    <TableHead className="text-foreground">Date</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                    <TableHead className="text-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center text-muted-foreground py-8">Loading...</TableCell>
                    </TableRow>
                  ) : sales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center text-muted-foreground py-8">No sales found</TableCell>
                    </TableRow>
                  ) : (
                    sales.map(sale => (
                      <TableRow key={sale.id} className="border-border hover:bg-muted/50">
                        <TableCell className="text-muted-foreground text-sm">{sale.id}</TableCell>
                        <TableCell className="text-foreground font-mono font-semibold">{sale.orderNumber}</TableCell>
                        <TableCell className="text-foreground">{sale.customerName}</TableCell>
                        <TableCell className="text-foreground text-right">{sale.items.length}</TableCell>
                        <TableCell className="text-foreground text-right">${(sale.total - sale.tax).toFixed(2)}</TableCell>
                        <TableCell className="text-foreground text-right">${sale.tax.toFixed(2)}</TableCell>
                        <TableCell className="text-foreground text-right font-semibold">${sale.total.toFixed(2)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{sale.paymentMethod}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                            sale.paymentStatus === 'paid' ? 'bg-success/10 border-success text-success' :
                            sale.paymentStatus === 'pending' ? 'bg-warning/10 border-warning text-warning' :
                            'bg-destructive/10 border-destructive text-destructive'
                          }`}>
                            {sale.paymentStatus?.charAt(0).toUpperCase() + sale.paymentStatus?.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{new Date(sale.date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(sale.status)}`}>
                            {sale.status.charAt(0).toUpperCase() + sale.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => { setSelectedSale(sale); setIsDetailOpen(true); }} variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                              <Eye size={16} />
                            </Button>
                            <Button onClick={() => { setSaleToDelete(sale.id); setIsDeleteOpen(true); }} variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={`Order ${selectedSale?.orderNumber}`} size="md">
        {selectedSale && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted-foreground text-sm">Customer</p>
                <p className="text-foreground font-semibold">{selectedSale.customerName}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Date</p>
                <p className="text-foreground font-semibold">{new Date(selectedSale.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Payment Method</p>
                <p className="text-foreground font-semibold">{selectedSale.paymentMethod}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Status</p>
                <p className="text-foreground font-semibold">{selectedSale.status.toUpperCase()}</p>
              </div>
            </div>
            <div className="border-t border-border pt-4 space-y-1">
              {selectedSale.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-foreground">{item.productName} × {item.quantity}</span>
                  <span className="text-muted-foreground">${item.total.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between">
                <p className="text-muted-foreground">Subtotal</p>
                <p className="text-foreground">${(selectedSale.total - selectedSale.tax).toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-muted-foreground">Tax</p>
                <p className="text-foreground">${selectedSale.tax.toFixed(2)}</p>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <p className="text-foreground">Total</p>
                <p className="text-primary">${selectedSale.total.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        title="Delete Sale"
        message="Are you sure you want to delete this sale record? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDangerous={true}
      />

      <ManageSaleModal
        isOpen={isManageSaleOpen}
        onClose={() => setIsManageSaleOpen(false)}
        onSave={handleSaveNewSale}
      />
    </DashboardLayout>
  );
}
