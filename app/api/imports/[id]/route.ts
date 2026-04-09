import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const importRecord = await prisma.import.findUnique({
    where: { id: parseInt(id) },
    include: { product: { select: { id: true, name: true } } },
  });
  if (!importRecord) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(importRecord);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { supplier, sku, quantity, cost, date, status, notes } = body;

  const product = await prisma.product.findUnique({ where: { sku } });
  const qty = parseInt(quantity);
  const unitCost = parseFloat(cost);

  const importRecord = await prisma.import.update({
    where: { id: parseInt(id) },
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

  return NextResponse.json(importRecord);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.import.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
