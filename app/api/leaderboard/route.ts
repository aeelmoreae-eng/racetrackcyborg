export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const limit = Math.min(100, Number(url.searchParams.get('limit') ?? 20))

    const laps = await prisma.lapTime.findMany({
      orderBy: { timeMs: 'asc' },
      take: limit,
      include: {
        car: { select: { name: true, carNumber: true } },
        session: { select: { driverName: true } },
      },
    })

    const formatted = (laps ?? []).map((lap: any) => ({
      driverName: lap?.session?.driverName ?? 'Unknown',
      carName: lap?.car?.name ?? 'Car',
      carNumber: lap?.car?.carNumber ?? 0,
      timeMs: lap?.timeMs ?? 0,
      lapNumber: lap?.lapNumber ?? 0,
      createdAt: lap?.createdAt?.toISOString?.() ?? '',
    }))

    return NextResponse.json({ laps: formatted })
  } catch (error: any) {
    console.error('Leaderboard error:', error)
    return NextResponse.json({ laps: [] })
  }
}
