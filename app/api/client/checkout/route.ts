import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { items, paymentMethod, shippingAddress } = await req.json();

  // Get user info
  const user = await prisma.user.findUnique({
    where: { id: parseInt(session.user.id) },
    select: { name: true, email: true, customerId: true },
  });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  // Find or create a Customer record linked to this user
  let customer = user.customerId
    ? await prisma.customer.findUnique({ where: { id: user.customerId } })
    : await prisma.customer.findUnique({ where: { email: user.email } });

  if (!customer) {
    customer = await prisma.customer.create({
      data: { name: user.name, email: user.email, phone: '', city: shippingAddress?.city ?? '' },
    });
    await prisma.user.update({
      where: { id: parseInt(session.user.id) },
      data: { customerId: customer.id },
    });
  }

  // Calculate totals
  const subtotal: number = items.reduce(
    (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  // Generate order number
  const lastSale = await prisma.sale.findFirst({ orderBy: { id: 'desc' } });
  const nextNum = lastSale ? lastSale.id + 1 : 1;
  const orderNumber = `ORD-${String(nextNum).padStart(3, '0')}`;

  const sale = await prisma.sale.create({
    data: {
      orderNumber,
      customerId: customer.id,
      customerName: user.name,
      subtotal,
      tax,
      total,
      paymentMethod: paymentMethod ?? 'card',
      paymentStatus: 'pending',
      status: 'pending',
      items: {
        create: items.map((item: { productId: number; productName: string; quantity: number; price: number }) => ({
          productId: item.productId ?? null,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.price,
          total: item.price * item.quantity,
        })),
      },
    },
    include: { items: true },
  });

  // Decrement stock
  for (const item of items) {
    if (item.productId) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
  }

  // Update customer stats
  await prisma.customer.update({
    where: { id: customer.id },
    data: { totalPurchases: { increment: 1 }, totalSpent: { increment: total } },
  });

  return NextResponse.json(sale, { status: 201 });
}
