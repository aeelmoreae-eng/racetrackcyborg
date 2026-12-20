export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { setCarCommand, getAllCarStates } from '@/lib/car-state'

export async function POST() {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Zero all car commands
  const states = getAllCarStates()
  for (const [carId] of states) {
    setCarCommand(carId, { throttle: 0, steering: 0, timestamp: Date.now() })
  }

  // Also zero via DB
  const cars = await prisma.car.findMany({ select: { id: true } })
  for (const car of cars ?? []) {
    setCarCommand(car.id, { throttle: 0, steering: 0, timestamp: Date.now() })
  }

  return NextResponse.json({ ok: true, message: 'All cars stopped' })
}
