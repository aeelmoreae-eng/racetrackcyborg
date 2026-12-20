export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCarState, setCarCommand, tickSimulation, initSimulatedCar, isSimulated } from '@/lib/car-state'
import { operatorApiGuard } from '@/lib/operator-guard'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await operatorApiGuard()
  if (denied) return denied
  try {
    const { id } = await params
    const body = await req.json()
    const throttle = Math.max(-100, Math.min(100, Number(body?.throttle ?? 0)))
    const steering = Math.max(-100, Math.min(100, Number(body?.steering ?? 0)))

    // Auto-init simulated car if not yet tracked
    const car = await prisma.car.findUnique({ where: { id }, select: { isOnline: true } })
    if (!isSimulated(id) && !car?.isOnline) {
      initSimulatedCar(id)
    }

    // Store command in memory
    setCarCommand(id, { throttle, steering, timestamp: Date.now() })

    // Check if simulated and tick
    const state = getCarState(id)
    if (state.simulated) {
      tickSimulation(id)
    }

    // Return current telemetry
    return NextResponse.json({
      ok: true,
      telemetry: state.telemetry,
    })
  } catch (error: any) {
    console.error('Command error:', error)
    return NextResponse.json({ ok: false, error: 'Failed' }, { status: 500 })
  }
}
