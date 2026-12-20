export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getCarState, setCarServos } from '@/lib/car-state'
import { operatorApiGuard } from '@/lib/operator-guard'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await operatorApiGuard()
  if (denied) return denied
  const { id } = await params
  return NextResponse.json({ servos: getCarState(id).servos })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await operatorApiGuard()
  if (denied) return denied
  try {
    const { id } = await params
    const body = await req.json()
    if (!Array.isArray(body?.servos)) {
      return NextResponse.json({ error: 'servos must be an array of angles (0-180)' }, { status: 400 })
    }
    return NextResponse.json({ ok: true, servos: setCarServos(id, body.servos) })
  } catch (error: any) {
    console.error('Servo update error:', error)
    return NextResponse.json({ ok: false, error: 'Failed' }, { status: 500 })
  }
}
