'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft } from 'lucide-react';
import { cartService, type Cart } from '@/lib/cart';
import { useCheckout } from '@/hooks/use-client';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const checkout = useCheckout();
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [step, setStep] = useState<'shipping' | 'payment' | 'confirm'>('shipping');
  const [shippingData, setShippingData] = useState({ address: '', city: '', zip: '' });
  const [paymentData, setPaymentData] = useState({ cardName: '', cardNumber: '', expiry: '', cvc: '' });

  useEffect(() => {
    const currentCart = cartService.getCart();
    if (currentCart.items.length === 0) {
      router.push('/client/products');
      return;
    }
    setCart(currentCart);
  }, [router]);

  if (status === 'loading') {
    return (
      <>
        <ClientNavbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </>
    );
  }

  if (!session) {
    router.push('/client/login');
    return null;
  }

  const tax = cart.total * 0.08;
  const finalTotal = cart.total + tax;

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('confirm');
  };

  const handlePlaceOrder = async () => {
    const items = cart.items.map((item) => ({
      productId: Number(item.productId),
      quantity: item.quantity,
      price: item.price,
    }));

    const result = await checkout.mutateAsync({
      items,
      shippingAddress: `${shippingData.address}, ${shippingData.city} ${shippingData.zip}`,
    });

    if (result?.id) {
      cartService.clearCart();
      router.push('/client/orders');
    }
  };

  const stepIndex = step === 'shipping' ? 0 : step === 'payment' ? 1 : 2;

  return (
    <>
      <ClientNavbar />
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/client/cart" className="flex items-center gap-2 text-primary hover:underline mb-8 font-medium">
            <ArrowLeft size={18} />
            Back to Cart
          </Link>

          <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-6 sm:mb-8">Checkout</h1>

          {/* Progress Steps */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8 sm:mb-12">
            {['Shipping', 'Payment', 'Confirm'].map((name, idx) => (
              <div
                key={name}
                className={`p-2 sm:p-4 rounded-lg border-2 text-center font-semibold text-xs sm:text-sm ${
                  idx <= stepIndex
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground'
                }`}
              >
                {idx + 1}. {name}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Forms */}
            <div className="lg:col-span-2">
              {step === 'shipping' && (
                <form onSubmit={handleShippingSubmit} className="bg-card border border-border rounded-lg p-4 sm:p-8 space-y-4 sm:space-y-6">
                  <h2 className="text-lg sm:text-2xl font-bold text-foreground">Shipping Address</h2>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Full Address</label>
                    <Input
                      type="text"
                      placeholder="123 Main Street"
                      value={shippingData.address}
                      onChange={(e) => setShippingData({ ...shippingData, address: e.target.value })}
                      className="bg-input border-border text-foreground"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-2">City</label>
                      <Input
                        type="text"
                        placeholder="New York"
                        value={shippingData.city}
                        onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                        className="bg-input border-border text-foreground"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-2">ZIP Code</label>
                      <Input
                        type="text"
                        placeholder="10001"
                        value={shippingData.zip}
                        onChange={(e) => setShippingData({ ...shippingData, zip: e.target.value })}
                        className="bg-input border-border text-foreground"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 font-semibold">
                    Continue to Payment
                  </Button>
                </form>
              )}

              {step === 'payment' && (
                <form onSubmit={handlePaymentSubmit} className="bg-card border border-border rounded-lg p-4 sm:p-8 space-y-4 sm:space-y-6">
                  <h2 className="text-lg sm:text-2xl font-bold text-foreground">Payment Details</h2>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Cardholder Name</label>
                    <Input
                      type="text"
                      placeholder="John Smith"
                      value={paymentData.cardName}
                      onChange={(e) => setPaymentData({ ...paymentData, cardName: e.target.value })}
                      className="bg-input border-border text-foreground"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Card Number</label>
                    <Input
                      type="text"
                      placeholder="4532 1234 5678 9010"
                      value={paymentData.cardNumber}
                      onChange={(e) => setPaymentData({ ...paymentData, cardNumber: e.target.value })}
                      className="bg-input border-border text-foreground"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-2">Expiry</label>
                      <Input
                        type="text"
                        placeholder="MM/YY"
                        value={paymentData.expiry}
                        onChange={(e) => setPaymentData({ ...paymentData, expiry: e.target.value })}
                        className="bg-input border-border text-foreground"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-2">CVC</label>
                      <Input
                        type="text"
                        placeholder="123"
                        value={paymentData.cvc}
                        onChange={(e) => setPaymentData({ ...paymentData, cvc: e.target.value })}
                        className="bg-input border-border text-foreground"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 font-semibold">
                    Review Order
                  </Button>
                </form>
              )}

              {step === 'confirm' && (
                <div className="bg-card border border-border rounded-lg p-4 sm:p-8 space-y-6">
                  <h2 className="text-lg sm:text-2xl font-bold text-foreground">Confirm Your Order</h2>
                  <div className="space-y-4 border-b border-border pb-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Shipping To:</p>
                      <p className="text-foreground font-semibold">{shippingData.address}, {shippingData.city} {shippingData.zip}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Payment Method:</p>
                      <p className="text-foreground font-semibold">Card ending in {paymentData.cardNumber.slice(-4)}</p>
                    </div>
                  </div>
                  {checkout.isError && (
                    <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg py-2 px-3">
                      Order failed. Please try again.
                    </p>
                  )}
                  <Button
                    onClick={handlePlaceOrder}
                    disabled={checkout.isPending}
                    className="w-full bg-green-600 text-white hover:bg-green-700 h-11 font-semibold"
                  >
                    {checkout.isPending ? 'Processing...' : 'Place Order'}
                  </Button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-lg p-4 sm:p-6 sticky top-32 space-y-4">
                <h3 className="text-lg font-bold text-foreground">Order Summary</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                      <span className="text-foreground truncate">{item.productName} ×{item.quantity}</span>
                      <span className="text-primary font-semibold flex-shrink-0 ml-2">${item.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground font-semibold">${cart.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (8%)</span>
                    <span className="text-foreground font-semibold">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-green-400 font-semibold">Free</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border text-lg">
                    <span className="font-bold text-foreground">Total</span>
                    <span className="font-bold text-primary">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
