import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: parseInt(session.user.id) },
    select: { id: true, name: true, email: true, phone: true, address: true, role: true },
  });

  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { name, phone, address } = await req.json();

  const user = await prisma.user.update({
    where: { id: parseInt(session.user.id) },
    data: { name, phone: phone ?? null, address: address ?? null },
    select: { id: true, name: true, email: true, phone: true, address: true },
  });

  return NextResponse.json(user);
}
