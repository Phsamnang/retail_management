import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? '';

  const products = await prisma.product.findMany({
    where: {
      status: { not: 'out-of-stock' },
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
      ...(category && category !== 'all' ? { category: { equals: category, mode: 'insensitive' } } : {}),
    },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, price: true, category: true, stock: true, status: true, description: true },
  });

  // Get unique categories for filter
  const allCategories = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  });

  return NextResponse.json({ products, categories: allCategories.map((c) => c.category) });
}
