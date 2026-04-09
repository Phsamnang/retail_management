import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Find the user's linked customer record
  const user = await prisma.user.findUnique({
    where: { id: parseInt(session.user.id) },
    select: { customerId: true, email: true },
  });

  // Try by customerId first, then fall back to matching by customerName/email
  let orders;
  if (user?.customerId) {
    orders = await prisma.sale.findMany({
      where: { customerId: user.customerId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  } else {
    // Match by email via customer record
    const customer = await prisma.customer.findUnique({ where: { email: user?.email ?? '' } });
    orders = customer
      ? await prisma.sale.findMany({
          where: { customerId: customer.id },
          include: { items: true },
          orderBy: { createdAt: 'desc' },
        })
      : [];
  }

  return NextResponse.json(orders);
}
