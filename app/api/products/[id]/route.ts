import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { sku, name, category, price, stock, supplier, description } = body;

  const stock_num = parseInt(stock);
  const status =
    stock_num === 0
      ? 'out-of-stock'
      : stock_num <= 10
      ? 'low-stock'
      : 'in-stock';

  const product = await prisma.product.update({
    where: { id: parseInt(id) },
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

  return NextResponse.json(product);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.product.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
