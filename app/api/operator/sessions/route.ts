export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const sessions = await prisma.raceSession.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { car: { select: { name: true, carNumber: true } } },
  })

  return NextResponse.json({ sessions })
}
