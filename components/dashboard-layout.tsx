'use client';

import React, { ReactNode, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarProvider } from '@/components/ui/sidebar';
import { LayoutDashboard, Package, TrendingUp, ShoppingCart, Users, BarChart3, Settings, Bell, Search, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Package, label: 'Inventory', href: '/inventory' },
  { icon: TrendingUp, label: 'Imports', href: '/imports' },
  { icon: ShoppingCart, label: 'Sales', href: '/sales' },
  { icon: Users, label: 'Customers', href: '/customers' },
  { icon: BarChart3, label: 'Reports', href: '/reports' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    } else if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.replace('/login');
    }
  }, [status, session, router]);

  if (status === 'loading' || status === 'unauthenticated') return null;

  const name = session?.user?.name ?? 'Admin';
  const username = session?.user?.username ?? name;
  const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => signOut({ callbackUrl: '/login' });

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background">
        <Sidebar className="border-r border-border bg-muted/30 w-64">
          <SidebarHeader className="border-b border-border px-5 py-5 space-y-4">
            <Link href="/" className="flex items-center gap-3 hover:opacity-85 transition-opacity">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm shadow-sm">RM</div>
              <div className="flex flex-col">
                <span className="text-base font-bold text-foreground leading-tight">RetailMgr</span>
                <span className="text-xs text-muted-foreground">Management</span>
              </div>
            </Link>
            <div className="bg-gradient-to-br from-primary/8 to-primary/5 border border-primary/15 rounded-xl p-3.5 space-y-2">
              <p className="text-xs font-semibold text-foreground">Active Store</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Main Branch</p>
                  <p className="text-xs text-muted-foreground">2024 Season</p>
                </div>
                <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <ShoppingCart size={16} className="text-primary" />
                </div>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="px-3 py-4">
            <SidebarMenu className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.label}>
                    <Link href={item.href} className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-all text-sm font-medium ${isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground hover:bg-primary/8'}`}>
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          <div className="border-t border-border px-5 py-3 mt-auto">
            <p className="text-xs text-muted-foreground text-center font-medium">v1.0.0</p>
          </div>
        </Sidebar>

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="border-b border-border bg-card px-6 py-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search products, orders..." className="pl-10 bg-input text-foreground placeholder:text-muted-foreground border-border rounded-lg text-sm" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="relative text-foreground hover:bg-primary/10 rounded-lg">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2.5 text-foreground hover:bg-primary/10 rounded-lg px-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">{initials}</AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:inline-block text-sm font-medium">{username}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44 bg-card border-border rounded-lg">
                    <DropdownMenuItem className="text-muted-foreground text-xs cursor-default">
                      Signed in as <span className="font-semibold text-foreground ml-1">{username}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer hover:bg-destructive/10 flex items-center gap-2">
                      <LogOut className="h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-background p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
