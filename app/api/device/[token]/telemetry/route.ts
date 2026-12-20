export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { setCarTelemetry } from '@/lib/car-state'

// ESP32 posts telemetry here
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params

    const car = await prisma.car.findUnique({ where: { deviceToken: token } })
    if (!car) {
      return NextResponse.json({ error: 'Invalid device token' }, { status: 401 })
    }

    const body = await req.json()
    const battery = Number(body?.battery ?? 100)
    const rssi = Number(body?.rssi ?? -40)
    const speed = Number(body?.speed ?? 0)
    const steeringAngle = Number(body?.steeringAngle ?? 0)

    // Update in-memory telemetry
    setCarTelemetry(car.id, {
      battery,
      rssi,
      speed,
      steeringAngle,
      timestamp: Date.now(),
    })

    // Update DB periodically (every telemetry post)
    await prisma.car.update({
      where: { id: car.id },
      data: {
        isOnline: true,
        lastSeenAt: new Date(),
        batteryLevel: battery,
        rssi,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('Telemetry error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
