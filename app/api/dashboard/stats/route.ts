import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [totalProducts, lowStockCount, totalCustomers, revenueAgg, totalSales] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: { in: ['low-stock', 'out-of-stock'] } } }),
    prisma.customer.count(),
    prisma.sale.aggregate({ where: { status: 'completed' }, _sum: { total: true } }),
    prisma.sale.count({ where: { status: 'completed' } }),
  ]);

  return NextResponse.json({
    totalProducts,
    lowStockCount,
    totalCustomers,
    totalRevenue: revenueAgg._sum.total ?? 0,
    totalSales,
  });
}
