'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { ShoppingCart, LogOut, User, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cartService } from '@/lib/cart';

export function ClientNavbar() {
  const { data: session } = useSession();
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const cart = cartService.getCart();
    setCartCount(cart.items.length);
  }, []);

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    signOut({ callbackUrl: '/client/login' });
  };

  return (
    <nav className="border-b border-border bg-card sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link href="/client" className="flex items-center gap-2 hover:opacity-80 transition-opacity flex-shrink-0">
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs sm:text-sm">
              RM
            </div>
            <span className="text-sm sm:text-lg font-bold text-foreground hidden sm:inline">RetailMgr Store</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            <Link href="/client/products" className="text-sm text-foreground hover:text-primary transition-colors font-medium">
              Products
            </Link>
            <Link href="/client/orders" className="text-sm text-foreground hover:text-primary transition-colors font-medium">
              Orders
            </Link>
            {session && (
              <Link href="/client/profile" className="text-sm text-foreground hover:text-primary transition-colors font-medium">
                Profile
              </Link>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/client/cart" className="relative text-foreground hover:text-primary transition-colors p-1.5 sm:p-0">
              <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {session ? (
              <>
                <div className="hidden md:block">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-foreground">
                        <User className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 bg-card border-border rounded-lg">
                      <DropdownMenuItem className="text-foreground cursor-pointer hover:bg-primary/10">
                        <Link href="/client/profile" className="flex items-center gap-2 w-full">
                          <User className="h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-foreground cursor-pointer hover:bg-primary/10">
                        <Link href="/client/orders" className="flex items-center gap-2 w-full">
                          <ShoppingCart className="h-4 w-4" />
                          Orders
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-destructive cursor-pointer hover:bg-destructive/10"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-foreground p-1.5"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </>
            ) : (
              <Link href="/client/login">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm px-2 sm:px-4 h-8 sm:h-10">
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && session && (
          <div className="md:hidden border-t border-border py-3 space-y-1 bg-card">
            <Link
              href="/client/products"
              className="block px-4 py-2.5 text-sm text-foreground hover:bg-primary/10 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              href="/client/orders"
              className="block px-4 py-2.5 text-sm text-foreground hover:bg-primary/10 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              My Orders
            </Link>
            <Link
              href="/client/profile"
              className="block px-4 py-2.5 text-sm text-foreground hover:bg-primary/10 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              My Profile
            </Link>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
