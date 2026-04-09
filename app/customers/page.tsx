'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ConfirmDialog } from '@/components/modals';
import { CustomerForm } from '@/components/forms';
import { Plus, Edit2, Trash2, Search, Users, ShoppingCart, TrendingUp } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  segment: 'retail' | 'wholesale' | 'corporate';
  totalPurchases: number;
  totalSpent: number;
  joinDate: string;
  notes?: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/customers?search=${encodeURIComponent(searchTerm)}`);
    const data = await res.json();
    setCustomers(data);
    setLoading(false);
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const getSegmentBadge = (segment: string) => {
    const segmentClasses = {
      'retail': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'wholesale': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'corporate': 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    };
    return segmentClasses[segment as keyof typeof segmentClasses] || segmentClasses['retail'];
  };

  const confirmDelete = async () => {
    if (customerToDelete == null) return;
    await fetch(`/api/customers/${customerToDelete}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setCustomerToDelete(null);
    fetchCustomers();
  };

  const handleFormSubmit = async (data: Record<string, string>) => {
    if (editingCustomer) {
      await fetch(`/api/customers/${editingCustomer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } else {
      await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    setIsModalOpen(false);
    fetchCustomers();
  };

  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const averageSpent = customers.length ? totalRevenue / customers.length : 0;
  const topCustomer = customers.length
    ? customers.reduce((prev, cur) => (prev.totalSpent > cur.totalSpent ? prev : cur))
    : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Customer Management</h1>
            <p className="text-muted-foreground mt-1">View customer profiles, purchase history, and segments.</p>
          </div>
          <Button onClick={() => { setEditingCustomer(null); setIsModalOpen(true); }} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
            <Plus size={18} />
            Add Customer
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Customers</p>
                <p className="text-2xl font-bold text-foreground mt-2">{customers.length}</p>
              </div>
              <Users className="text-primary/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Revenue</p>
                <p className="text-2xl font-bold text-foreground mt-2">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              <ShoppingCart className="text-accent/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Average Spent</p>
                <p className="text-2xl font-bold text-foreground mt-2">${averageSpent.toFixed(2)}</p>
              </div>
              <TrendingUp className="text-primary/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Top Customer</p>
                <p className="text-lg font-bold text-foreground mt-2">{topCustomer?.name ?? '-'}</p>
              </div>
              <Users className="text-green-500/40" size={32} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-input border-border text-foreground"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-foreground">ID</TableHead>
                  <TableHead className="text-foreground">Name</TableHead>
                  <TableHead className="text-foreground">Email</TableHead>
                  <TableHead className="text-foreground">Phone</TableHead>
                  <TableHead className="text-foreground">City</TableHead>
                  <TableHead className="text-foreground">Segment</TableHead>
                  <TableHead className="text-foreground text-right">Orders</TableHead>
                  <TableHead className="text-foreground text-right">Total Spent</TableHead>
                  <TableHead className="text-foreground">Join Date</TableHead>
                  <TableHead className="text-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center text-muted-foreground py-8">Loading...</TableCell>
                  </TableRow>
                ) : customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center text-muted-foreground py-8">No customers found</TableCell>
                  </TableRow>
                ) : (
                  customers.map(customer => (
                    <TableRow key={customer.id} className="border-border hover:bg-muted/50">
                      <TableCell className="text-muted-foreground text-sm">{customer.id}</TableCell>
                      <TableCell className="text-foreground font-semibold">{customer.name}</TableCell>
                      <TableCell className="text-foreground text-sm">{customer.email}</TableCell>
                      <TableCell className="text-foreground text-sm">{customer.phone}</TableCell>
                      <TableCell className="text-muted-foreground">{customer.city}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSegmentBadge(customer.segment)}`}>
                          {customer.segment.charAt(0).toUpperCase() + customer.segment.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground text-right font-semibold">{customer.totalPurchases}</TableCell>
                      <TableCell className="text-foreground text-right font-semibold">${customer.totalSpent.toFixed(2)}</TableCell>
                      <TableCell className="text-muted-foreground">{new Date(customer.joinDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button onClick={() => { setEditingCustomer(customer); setIsModalOpen(true); }} variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                            <Edit2 size={16} />
                          </Button>
                          <Button onClick={() => { setCustomerToDelete(customer.id); setIsDeleteOpen(true); }} variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
        size="md"
      >
        <CustomerForm
          onSubmit={handleFormSubmit}
          initialData={editingCustomer ? {
            name: editingCustomer.name,
            email: editingCustomer.email,
            phone: editingCustomer.phone,
            city: editingCustomer.city,
            segment: editingCustomer.segment,
            notes: editingCustomer.notes ?? '',
          } : undefined}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDangerous={true}
      />
    </DashboardLayout>
  );
}
