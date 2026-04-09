'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ClientNavbar } from '@/components/client-navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Search } from 'lucide-react';
import { cartService } from '@/lib/cart';
import { useClientProducts } from '@/hooks/use-client';

export default function ProductsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [addedToCart, setAddedToCart] = useState<number | null>(null);

  const { data, isLoading } = useClientProducts(searchTerm, selectedCategory);
  const products = data?.products ?? [];
  const categories: string[] = data?.categories ?? [];

  const handleAddToCart = (product: { id: number; name: string; price: number; stock: number }) => {
    if (!session) {
      router.push('/client/login');
      return;
    }

    cartService.addItem({
      productId: String(product.id),
      productName: product.name,
      price: product.price,
      quantity: 1,
      image: '📦',
    });

    setAddedToCart(product.id);
    setTimeout(() => setAddedToCart(null), 2000);
  };

  return (
    <>
      <ClientNavbar />
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-3">Our Products</h1>
            <p className="text-lg text-muted-foreground">Browse and order from our selection of quality products</p>
          </div>

          <div className="mb-8 space-y-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 bg-card border-border text-foreground"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                  selectedCategory === ''
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border text-foreground hover:border-primary/50'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border text-foreground hover:border-primary/50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-lg overflow-hidden animate-pulse">
                  <div className="h-48 bg-muted/30" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-10 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product: { id: number; name: string; price: number; category: string; stock: number }) => (
                <div key={product.id} className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-48 bg-muted/30 flex items-center justify-center text-5xl">
                    📦
                  </div>
                  <div className="p-4 space-y-3">
                    <h3 className="text-lg font-semibold text-foreground">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{product.category}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
                      <span className="text-xs font-medium text-green-400 bg-green-500/10 px-2 py-1 rounded">
                        In Stock
                      </span>
                    </div>
                    <Button
                      onClick={() => handleAddToCart(product)}
                      className={`w-full h-10 font-semibold transition-all ${
                        addedToCart === product.id
                          ? 'bg-green-600 text-white'
                          : 'bg-primary text-primary-foreground hover:bg-primary/90'
                      }`}
                    >
                      <ShoppingCart size={16} className="mr-2" />
                      {addedToCart === product.id ? '✓ Added' : 'Add to Cart'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">No products found matching your criteria</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
