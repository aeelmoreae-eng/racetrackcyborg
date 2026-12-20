export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCarState } from '@/lib/car-state'

// ESP32 polls this endpoint to get the latest command
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params

    const car = await prisma.car.findUnique({ where: { deviceToken: token } })
    if (!car) {
      return NextResponse.json({ error: 'Invalid device token' }, { status: 401 })
    }

    // Update last seen
    await prisma.car.update({
      where: { id: car.id },
      data: { isOnline: true, lastSeenAt: new Date() },
    })

    const state = getCarState(car.id)
    const cmd = state.command

    // Map normalized -100..100 to servo microseconds
    const steeringDeg = mapToServo(cmd.steering, car.steeringMin, car.steeringMax, car.steeringCenter, car.steeringTrim)
    const steeringUs = degToUs(steeringDeg)
    const throttleLimited = Math.round(cmd.throttle * (car.speedLimit / 100))
    const throttleUs = mapThrottleToEsc(throttleLimited)

    return NextResponse.json({
      throttle: throttleLimited,
      steering: cmd.steering,
      throttle_us: throttleUs,
      steering_deg: steeringDeg,
      steering_us: steeringUs,
      servos: state.servos,
      servos_us: state.servos.map(degToUs),
      timestamp: cmd.timestamp,
    })
  } catch (error: any) {
    console.error('Device command error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

function mapToServo(normalized: number, min: number, max: number, center: number, trim: number): number {
  // normalized: -100..100
  // output: servo angle in degrees
  const range = normalized < 0 ? center - min : max - center
  const angle = center + trim + (normalized / 100) * range
  return Math.round(Math.max(min, Math.min(max, angle)))
}

function degToUs(deg: number): number {
  // 0..180 degrees -> 500..2500 microseconds (standard servo pulse range)
  return 500 + Math.round((Math.max(0, Math.min(180, deg)) / 180) * 2000)
}

function mapThrottleToEsc(throttle: number): number {
  // Map -100..100 to typical ESC PWM: 1000us (full reverse) - 1500us (neutral) - 2000us (full forward)
  return 1500 + Math.round(throttle * 5)
}
