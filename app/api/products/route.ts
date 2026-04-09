import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';

  const products = await prisma.product.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { sku: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sku, name, category, price, stock, supplier, description } = body;

  const existing = await prisma.product.findUnique({ where: { sku } });
  if (existing) {
    return NextResponse.json({ error: 'SKU already exists' }, { status: 409 });
  }

  const stock_num = parseInt(stock);
  const status =
    stock_num === 0
      ? 'out-of-stock'
      : stock_num <= 10
      ? 'low-stock'
      : 'in-stock';

  const product = await prisma.product.create({
    data: {
      sku,
      name,
      category,
      price: parseFloat(price),
      stock: stock_num,
      supplier,
      description: description ?? null,
      status,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
