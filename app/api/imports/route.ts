import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';

  const imports = await prisma.import.findMany({
    where: search
      ? {
          OR: [
            { supplier: { contains: search, mode: 'insensitive' } },
            { sku: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    include: { product: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(imports);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { supplier, sku, quantity, cost, date, status, notes } = body;

  // Try to find product by SKU to link it
  const product = await prisma.product.findUnique({ where: { sku } });

  const qty = parseInt(quantity);
  const unitCost = parseFloat(cost);

  const importRecord = await prisma.import.create({
    data: {
      supplier,
      sku,
      productId: product?.id ?? null,
      quantity: qty,
      unitCost,
      totalCost: qty * unitCost,
      date: new Date(date),
      status,
      notes: notes ?? null,
    },
    include: { product: { select: { id: true, name: true } } },
  });

  // If status is received/verified and product exists, increase stock
  if ((status === 'received' || status === 'verified') && product) {
    await prisma.product.update({
      where: { id: product.id },
      data: { stock: { increment: qty } },
    });
  }

  return NextResponse.json(importRecord, { status: 201 });
}
