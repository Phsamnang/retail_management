import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';

  const sales = await prisma.sale.findMany({
    where: search
      ? {
          OR: [
            { orderNumber: { contains: search, mode: 'insensitive' } },
            { customerName: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(sales);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { customer, customerId, items, paymentMethod, paymentStatus, notes, subtotal, tax, total } = body;

  // Generate next order number
  const lastSale = await prisma.sale.findFirst({ orderBy: { id: 'desc' } });
  const nextNum = lastSale ? lastSale.id + 1 : 1;
  const orderNumber = `ORD-${String(nextNum).padStart(3, '0')}`;

  const sale = await prisma.sale.create({
    data: {
      orderNumber,
      customerName: customer,
      customerId: customerId ? parseInt(customerId) : null,
      subtotal,
      tax,
      total,
      paymentMethod,
      paymentStatus: paymentStatus ?? 'pending',
      notes: notes ?? null,
      status: 'completed',
      items: {
        create: items.map((item: { productId: string; productName: string; quantity: number; unitPrice: number; total: number }) => ({
          productId: item.productId ? parseInt(item.productId) : null,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })),
      },
    },
    include: { items: true },
  });

  // Update product stock for each item
  for (const item of items) {
    if (item.productId) {
      await prisma.product.update({
        where: { id: parseInt(item.productId) },
        data: { stock: { decrement: item.quantity } },
      });
    }
  }

  // Update customer stats
  if (customerId) {
    await prisma.customer.update({
      where: { id: parseInt(customerId) },
      data: {
        totalPurchases: { increment: 1 },
        totalSpent: { increment: total },
      },
    });
  }

  return NextResponse.json(sale, { status: 201 });
}
