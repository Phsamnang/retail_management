'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus, Trash2, ShoppingCart, Search } from 'lucide-react';

interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  sku: string;
}

interface Customer {
  id: number;
  name: string;
  email: string;
}

interface ManageSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sale: {
    customer: string;
    customerId?: string;
    items: { productId: string; productName: string; quantity: number; unitPrice: number; total: number }[];
    paymentMethod: string;
    notes: string;
    subtotal: number;
    tax: number;
    total: number;
  }) => void;
  initialData?: {
    customer?: string;
    items?: SaleItem[];
    paymentMethod?: string;
    notes?: string;
  };
}

export function ManageSaleModal({ isOpen, onClose, onSave, initialData }: ManageSaleModalProps) {
  const [step, setStep] = useState<'customer' | 'items' | 'payment'>('customer');
  const [customer, setCustomer] = useState(initialData?.customer || '');
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<SaleItem[]>(initialData?.items || []);
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'credit-card');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/products').then(r => r.json()).then(setProducts);
    fetch('/api/customers').then(r => r.json()).then(setCustomers);
  }, [isOpen]);

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleAddItem = (prod: Product, qty: number) => {
    const existing = items.find(i => i.productId === String(prod.id));
    if (existing) {
      setItems(items.map(i =>
        i.productId === String(prod.id)
          ? { ...i, quantity: i.quantity + qty, total: (i.quantity + qty) * i.unitPrice }
          : i
      ));
    } else {
      const newItem: SaleItem = {
        id: Math.random().toString(),
        productId: String(prod.id),
        productName: prod.name,
        quantity: qty,
        unitPrice: prod.price,
        total: prod.price * qty,
      };
      setItems([...items, newItem]);
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSave = () => {
    if (!customer || items.length === 0) {
      alert('Please select a customer and add items');
      return;
    }
    onSave({ customer, customerId: customerId || undefined, items, paymentMethod, notes, subtotal, tax, total });
    onClose();
  };

  const handleClose = () => {
    setStep('customer');
    setCustomer('');
    setCustomerId('');
    setItems([]);
    setPaymentMethod('credit-card');
    setNotes('');
    onClose();
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader className="border-b border-border pb-4">
          <DialogTitle className="text-2xl font-bold text-foreground">
            {initialData ? 'Edit Sale' : 'Create New Sale'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-2">
            Complete the steps below to create or edit a sale
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {(['customer', 'items', 'payment'] as const).map((s, idx) => (
              <div key={s} className="flex items-center flex-1">
                <button
                  onClick={() => setStep(s)}
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold text-sm transition-all ${
                    step === s
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {idx + 1}
                </button>
                {idx < 2 && <div className={`flex-1 h-1 mx-2 transition-all ${step !== 'customer' && idx < (['customer', 'items', 'payment'].indexOf(step)) ? 'bg-accent' : 'bg-border'}`} />}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs font-medium text-muted-foreground">
            <span>Customer</span>
            <span>Items</span>
            <span>Payment</span>
          </div>

          {/* Customer Step */}
          {step === 'customer' && (
            <div className="space-y-4">
              <div>
                <Label className="text-foreground font-semibold mb-2 block">Select Customer</Label>
                <Select
                  value={customerId}
                  onValueChange={(val) => {
                    setCustomerId(val);
                    const found = customers.find(c => String(c.id) === val);
                    if (found) setCustomer(found.name);
                  }}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Choose a customer..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {customers.map(c => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name} — {c.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {customer && (
                <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                  <p className="text-sm text-foreground font-medium">Selected: <span className="text-accent font-bold">{customer}</span></p>
                </div>
              )}
            </div>
          )}

          {/* Items Step */}
          {step === 'items' && (
            <div className="flex flex-col max-h-96 gap-3">
              <div className="space-y-3 bg-muted/20 p-3 rounded-lg border border-border">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 bg-input border-border text-foreground"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 border border-border rounded-lg bg-input/20 p-3">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(prod => (
                    <div key={prod.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-card border border-border hover:border-primary/50 transition-all">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{prod.name}</p>
                        <p className="text-xs text-muted-foreground">{prod.sku} · Stock: {prod.stock}</p>
                        <p className="text-lg font-bold text-primary">${prod.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          min="1"
                          max={prod.stock}
                          defaultValue="1"
                          id={`qty-${prod.id}`}
                          className="w-14 px-2 py-1 bg-input border border-border rounded text-foreground text-center text-sm font-medium"
                        />
                        <Button
                          onClick={() => {
                            const qtyInput = document.getElementById(`qty-${prod.id}`) as HTMLInputElement;
                            const qty = Math.max(1, parseInt(qtyInput?.value) || 1);
                            handleAddItem(prod, qty);
                            qtyInput.value = '1';
                          }}
                          className="bg-accent text-accent-foreground hover:bg-accent/90 px-2 py-1 h-auto"
                        >
                          <Plus size={16} />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <ShoppingCart size={32} className="text-muted-foreground mb-2" />
                    <p className="text-muted-foreground text-sm">No products found</p>
                  </div>
                )}
              </div>

              <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-foreground font-semibold text-sm">Order ({items.length})</Label>
                  <span className="text-lg font-bold text-primary">${subtotal.toFixed(2)}</span>
                </div>
                {items.length > 0 && (
                  <div className="space-y-1 max-h-20 overflow-y-auto text-sm">
                    {items.map(item => (
                      <div key={item.id} className="flex justify-between items-center">
                        <span className="text-foreground truncate flex-1">{item.productName}</span>
                        <span className="text-muted-foreground flex-shrink-0">×{item.quantity}</span>
                        <span className="text-primary font-semibold w-16 text-right">${item.total.toFixed(2)}</span>
                        <button onClick={() => handleRemoveItem(item.id)} className="text-destructive hover:bg-destructive/10 p-0.5 ml-1">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Step */}
          {step === 'payment' && (
            <div className="space-y-6">
              <div className="bg-input/30 border border-border rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
                  <span className="text-foreground font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-border pt-2">
                  <span className="text-muted-foreground">Tax (8%)</span>
                  <span className="text-foreground font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-border pt-2">
                  <span className="text-foreground">Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <Label className="text-foreground font-semibold mb-3 block">Payment Method</Label>
                <div className="grid grid-cols-2 gap-3">
                  {['credit-card', 'debit-card', 'cash', 'check', 'pay-later'].map(method => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        paymentMethod === method
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-input text-foreground hover:border-primary/50'
                      }`}
                    >
                      {method === 'credit-card' && 'Credit Card'}
                      {method === 'debit-card' && 'Debit Card'}
                      {method === 'cash' && 'Cash'}
                      {method === 'check' && 'Check'}
                      {method === 'pay-later' && 'Pay Later'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-foreground font-semibold mb-2 block">Order Notes (Optional)</Label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any special notes or instructions..."
                  className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary text-sm resize-none"
                  rows={3}
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-border pt-4 flex justify-between">
          <Button onClick={handleClose} variant="outline" className="border-border text-foreground hover:bg-muted">
            Cancel
          </Button>
          <div className="flex gap-3">
            {step !== 'customer' && (
              <Button
                onClick={() => {
                  const steps = ['customer', 'items', 'payment'] as const;
                  setStep(steps[steps.indexOf(step) - 1]);
                }}
                variant="outline"
                className="border-border text-foreground hover:bg-muted"
              >
                Back
              </Button>
            )}
            {step !== 'payment' ? (
              <Button
                onClick={() => {
                  if (step === 'customer' && !customer) { alert('Please select a customer'); return; }
                  if (step === 'items' && items.length === 0) { alert('Please add at least one item'); return; }
                  const steps = ['customer', 'items', 'payment'] as const;
                  setStep(steps[steps.indexOf(step) + 1]);
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Next
              </Button>
            ) : (
              <Button onClick={handleSave} className="bg-green-600 text-white hover:bg-green-700 flex items-center gap-2">
                Complete Sale
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
