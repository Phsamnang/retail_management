'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, ArrowLeft } from 'lucide-react';
import { cartService, type Cart } from '@/lib/cart';
import { authService } from '@/lib/auth';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      router.push('/client/login');
      return;
    }

    const currentCart = cartService.getCart();
    setCart(currentCart);
    setIsLoading(false);
  }, [router]);

  const handleRemoveItem = (itemId: string) => {
    const updatedCart = cartService.removeItem(itemId);
    setCart(updatedCart);
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) return;
    const updatedCart = cartService.updateQuantity(itemId, quantity);
    setCart(updatedCart);
  };

  const handleCheckout = () => {
    router.push('/client/checkout');
  };

  const tax = cart.total * 0.08;
  const finalTotal = cart.total + tax;

  if (isLoading) {
    return (
      <>
        <ClientNavbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground">Loading cart...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <ClientNavbar />
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <Link href="/client/products" className="flex items-center gap-2 text-primary hover:underline mb-8 font-medium">
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>

          <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-6 sm:mb-8">Shopping Cart</h1>

          {cart.items.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-3 sm:space-y-4">
                {cart.items.map(item => (
                  <div key={item.id} className="bg-card border border-border rounded-lg p-3 sm:p-6 flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-lg bg-muted/30 flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0">
                      {item.image}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 space-y-2">
                      <h3 className="text-base sm:text-lg font-semibold text-foreground">{item.productName}</h3>
                      <p className="text-xl sm:text-2xl font-bold text-primary">${item.price.toFixed(2)}</p>
                      
                      {/* Quantity Control */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-2 mt-3 sm:mt-4">
                        <label className="text-xs sm:text-sm text-muted-foreground">Qty:</label>
                        <div className="flex items-center border border-border rounded-lg w-fit">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="px-2.5 sm:px-3 py-1 text-foreground hover:bg-muted/50 transition-colors text-sm"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value))}
                            className="w-10 sm:w-12 text-center bg-transparent text-foreground text-sm"
                          />
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 sm:px-3 py-1 text-foreground hover:bg-muted/50 transition-colors text-sm"
                          >
                            +</button>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="sm:ml-auto px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-card border border-border rounded-lg p-6 space-y-4 sticky top-20">
                  <h2 className="text-xl font-bold text-foreground">Order Summary</h2>
                  
                  <div className="space-y-3 border-b border-border pb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold text-foreground">${cart.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Tax (8%)</span>
                      <span className="font-semibold text-foreground">${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-semibold text-success">Free</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    <span className="text-lg font-bold text-foreground">Total</span>
                    <span className="text-2xl font-bold text-primary">${finalTotal.toFixed(2)}</span>
                  </div>

                  <Button
                    onClick={handleCheckout}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 font-semibold"
                  >
                    Proceed to Checkout
                  </Button>

                  <Button
                    asChild
                    variant="ghost"
                    className="w-full text-primary hover:bg-primary/10"
                  >
                    <Link href="/client/products">Continue Shopping</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🛒</div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Add some products to get started</p>
              <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/client/products">Start Shopping</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
