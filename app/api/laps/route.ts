export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { operatorApiGuard } from '@/lib/operator-guard'

export async function POST(req: NextRequest) {
  const denied = await operatorApiGuard()
  if (denied) return denied
  try {
    const body = await req.json()
    const { carId, lapNumber, timeMs } = body ?? {}

    if (!carId || !lapNumber || !timeMs) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const session = await auth()
    const driverName = session?.user?.name ?? 'Guest Driver'

    // Find or create a session for this driver/car
    let raceSession = await prisma.raceSession.findFirst({
      where: { carId, status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
    })

    if (!raceSession) {
      raceSession = await prisma.raceSession.create({
        data: {
          carId,
          driverName,
          userId: session?.user?.id ?? null,
          status: 'ACTIVE',
          startedAt: new Date(),
        },
      })
    }

    const lap = await prisma.lapTime.create({
      data: {
        sessionId: raceSession.id,
        carId,
        lapNumber,
        timeMs,
      },
    })

    return NextResponse.json({ id: lap.id, timeMs: lap.timeMs })
  } catch (error: any) {
    console.error('Lap error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
