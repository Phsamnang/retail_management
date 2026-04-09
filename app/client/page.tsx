'use client';

import React from 'react';
import Link from 'next/link';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import { Zap, Truck, Shield, Users } from 'lucide-react';

export default function ClientLandingPage() {
  return (
    <>
      <ClientNavbar />
      <div className="bg-background">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-6">
            Welcome to RetailMgr Store
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover quality products and enjoy seamless shopping with our modern online store. Fast shipping, secure checkout, and excellent customer service.
          </p>
          <Link href="/client/products">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-lg font-semibold">
              Start Shopping
            </Button>
          </Link>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">Why Choose Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Zap,
                title: 'Fast Delivery',
                description: 'Get your orders delivered quickly with our reliable shipping partners',
              },
              {
                icon: Shield,
                title: 'Secure Payment',
                description: 'Your payments are protected with industry-leading security standards',
              },
              {
                icon: Truck,
                title: 'Free Shipping',
                description: 'Enjoy free shipping on all orders over $50',
              },
              {
                icon: Users,
                title: '24/7 Support',
                description: 'Our customer service team is always ready to help you',
              },
            ].map((feature, index) => (
              <div key={index} className="bg-card border border-border rounded-lg p-6 text-center">
                <div className="flex justify-center mb-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-12 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Start Shopping?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Browse our extensive catalog of quality products and place your order today.
            </p>
            <Link href="/client/products">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 font-semibold">
                Browse Products
              </Button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border bg-card mt-16 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-muted-foreground">&copy; 2024 RetailMgr Store. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
