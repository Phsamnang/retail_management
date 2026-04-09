'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/modals';
import { ConfirmDialog } from '@/components/modals';
import { ProductForm } from '@/components/forms';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  supplier: string;
  description?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/products?search=${encodeURIComponent(searchTerm)}`);
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'in-stock': 'bg-green-500/20 text-green-400 border-green-500/30',
      'low-stock': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'out-of-stock': 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return statusClasses[status as keyof typeof statusClasses] || statusClasses['in-stock'];
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (id: number) => {
    setProductToDelete(id);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete == null) return;
    await fetch(`/api/products/${productToDelete}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setProductToDelete(null);
    fetchProducts();
  };

  const handleFormSubmit = async (data: Record<string, string>) => {
    if (editingProduct) {
      await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } else {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    setIsModalOpen(false);
    fetchProducts();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Inventory Management</h1>
            <p className="text-muted-foreground mt-1">Track and manage your product inventory.</p>
          </div>
          <Button onClick={handleAddProduct} className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2">
            <Plus size={18} />
            Add Product
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Search by product name or SKU..."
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
                  <TableHead className="text-foreground">SKU</TableHead>
                  <TableHead className="text-foreground">Product Name</TableHead>
                  <TableHead className="text-foreground">Category</TableHead>
                  <TableHead className="text-foreground text-right">Price</TableHead>
                  <TableHead className="text-foreground text-right">Stock</TableHead>
                  <TableHead className="text-foreground">Supplier</TableHead>
                  <TableHead className="text-foreground">Status</TableHead>
                  <TableHead className="text-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">Loading...</TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">No products found</TableCell>
                  </TableRow>
                ) : (
                  products.map(product => (
                    <TableRow key={product.id} className="border-border hover:bg-muted/50">
                      <TableCell className="text-muted-foreground text-sm">{product.id}</TableCell>
                      <TableCell className="text-foreground font-mono">{product.sku}</TableCell>
                      <TableCell className="text-foreground">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">{product.category}</TableCell>
                      <TableCell className="text-foreground text-right">${product.price.toFixed(2)}</TableCell>
                      <TableCell className="text-foreground text-right font-semibold">{product.stock}</TableCell>
                      <TableCell className="text-muted-foreground">{product.supplier}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(product.status)}`}>
                          {product.status === 'in-stock' ? 'In Stock' : product.status === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button onClick={() => handleEditProduct(product)} variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                            <Edit2 size={16} />
                          </Button>
                          <Button onClick={() => handleDeleteProduct(product.id)} variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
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
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        size="md"
      >
        <ProductForm
          onSubmit={handleFormSubmit}
          initialData={editingProduct ? {
            sku: editingProduct.sku,
            name: editingProduct.name,
            category: editingProduct.category,
            price: String(editingProduct.price),
            stock: String(editingProduct.stock),
            supplier: editingProduct.supplier,
            description: editingProduct.description ?? '',
          } : undefined}
        />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDangerous={true}
      />
    </DashboardLayout>
  );
}
