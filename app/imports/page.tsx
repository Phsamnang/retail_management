'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ConfirmDialog } from '@/components/modals';
import { ImportForm } from '@/components/forms';
import { Plus, Edit2, Trash2, Search, Package } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Import {
  id: number;
  supplier: string;
  sku: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  date: string;
  status: 'pending' | 'received' | 'verified';
  notes?: string;
}

export default function ImportsPage() {
  const [imports, setImports] = useState<Import[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingImport, setEditingImport] = useState<Import | null>(null);
  const [importToDelete, setImportToDelete] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchImports = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/imports?search=${encodeURIComponent(searchTerm)}`);
    const data = await res.json();
    setImports(data);
    setLoading(false);
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(fetchImports, 300);
    return () => clearTimeout(timer);
  }, [fetchImports]);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'pending': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'received': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'verified': 'bg-green-500/20 text-green-400 border-green-500/30',
    };
    return statusClasses[status as keyof typeof statusClasses] || statusClasses['pending'];
  };

  const confirmDelete = async () => {
    if (importToDelete == null) return;
    await fetch(`/api/imports/${importToDelete}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setImportToDelete(null);
    fetchImports();
  };

  const handleFormSubmit = async (data: Record<string, string>) => {
    if (editingImport) {
      await fetch(`/api/imports/${editingImport.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } else {
      await fetch('/api/imports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    setIsModalOpen(false);
    fetchImports();
  };

  const totalValue = imports.reduce((sum, imp) => sum + imp.totalCost, 0);
  const pendingImports = imports.filter(i => i.status === 'pending').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Imports Management</h1>
            <p className="text-muted-foreground mt-1">Track supplier imports and inventory acquisitions.</p>
          </div>
          <Button onClick={() => { setEditingImport(null); setIsModalOpen(true); }} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
            <Plus size={18} />
            Record Import
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Imports</p>
                <p className="text-2xl font-bold text-foreground mt-2">{imports.length}</p>
              </div>
              <Package className="text-primary/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Value</p>
                <p className="text-2xl font-bold text-foreground mt-2">${totalValue.toLocaleString()}</p>
              </div>
              <Package className="text-accent/40" size={32} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Pending</p>
                <p className="text-2xl font-bold text-foreground mt-2">{pendingImports}</p>
              </div>
              <Package className="text-yellow-500/40" size={32} />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search by supplier or SKU..."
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
                  <TableHead className="text-foreground">Supplier</TableHead>
                  <TableHead className="text-foreground">SKU</TableHead>
                  <TableHead className="text-foreground text-right">Quantity</TableHead>
                  <TableHead className="text-foreground text-right">Unit Cost</TableHead>
                  <TableHead className="text-foreground text-right">Total Cost</TableHead>
                  <TableHead className="text-foreground">Date</TableHead>
                  <TableHead className="text-foreground">Status</TableHead>
                  <TableHead className="text-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">Loading...</TableCell>
                  </TableRow>
                ) : imports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">No imports found</TableCell>
                  </TableRow>
                ) : (
                  imports.map(imp => (
                    <TableRow key={imp.id} className="border-border hover:bg-muted/50">
                      <TableCell className="text-muted-foreground text-sm">{imp.id}</TableCell>
                      <TableCell className="text-foreground font-medium">{imp.supplier}</TableCell>
                      <TableCell className="text-foreground font-mono">{imp.sku}</TableCell>
                      <TableCell className="text-foreground text-right">{imp.quantity}</TableCell>
                      <TableCell className="text-foreground text-right">${imp.unitCost.toFixed(2)}</TableCell>
                      <TableCell className="text-foreground text-right font-semibold">${imp.totalCost.toLocaleString()}</TableCell>
                      <TableCell className="text-muted-foreground">{new Date(imp.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(imp.status)}`}>
                          {imp.status.charAt(0).toUpperCase() + imp.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button onClick={() => { setEditingImport(imp); setIsModalOpen(true); }} variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                            <Edit2 size={16} />
                          </Button>
                          <Button onClick={() => { setImportToDelete(imp.id); setIsDeleteOpen(true); }} variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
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
        title={editingImport ? 'Edit Import' : 'Record New Import'}
        size="md"
      >
        <ImportForm
          onSubmit={handleFormSubmit}
          initialData={editingImport ? {
            supplier: editingImport.supplier,
            sku: editingImport.sku,
            quantity: String(editingImport.quantity),
            cost: String(editingImport.unitCost),
            date: editingImport.date.split('T')[0],
            status: editingImport.status,
            notes: editingImport.notes ?? '',
          } : undefined}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        title="Delete Import"
        message="Are you sure you want to delete this import record? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDangerous={true}
      />
    </DashboardLayout>
  );
}
