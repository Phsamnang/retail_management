import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  // Sales trend: last 6 months grouped by month
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const sales = await prisma.sale.findMany({
    where: { createdAt: { gte: sixMonthsAgo } },
    select: { createdAt: true, total: true },
  });

  const monthMap: Record<string, { month: string; orders: number; revenue: number }> = {};
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  sales.forEach((s) => {
    const key = `${s.createdAt.getFullYear()}-${s.createdAt.getMonth()}`;
    const label = months[s.createdAt.getMonth()];
    if (!monthMap[key]) monthMap[key] = { month: label, orders: 0, revenue: 0 };
    monthMap[key].orders += 1;
    monthMap[key].revenue += s.total;
  });

  const salesTrend = Object.values(monthMap).slice(-6);

  // Inventory by category
  const products = await prisma.product.findMany({ select: { category: true, stock: true, status: true } });
  const catMap: Record<string, { inStock: number; lowStock: number; outOfStock: number }> = {};

  products.forEach((p) => {
    if (!catMap[p.category]) catMap[p.category] = { inStock: 0, lowStock: 0, outOfStock: 0 };
    if (p.status === 'in-stock') catMap[p.category].inStock++;
    else if (p.status === 'low-stock') catMap[p.category].lowStock++;
    else catMap[p.category].outOfStock++;
  });

  const inventoryByCategory = Object.entries(catMap).map(([category, counts]) => ({
    category,
    ...counts,
  }));

  // Recent products and orders for dashboard tables
  const [recentProducts, recentSales, recentCustomers] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.sale.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { items: true } }),
    prisma.customer.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
  ]);

  return NextResponse.json({ salesTrend, inventoryByCategory, recentProducts, recentSales, recentCustomers });
}
