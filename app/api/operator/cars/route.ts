export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cars = await prisma.car.findMany({ orderBy: { carNumber: 'asc' } })
  return NextResponse.json({ cars })
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { carId, ...updates } = body ?? {}
    if (!carId) return NextResponse.json({ error: 'carId required' }, { status: 400 })

    // Whitelist fields
    const allowed: Record<string, any> = {}
    const fields = ['speedLimit', 'isEnabled', 'steeringCenter', 'steeringMin', 'steeringMax', 'steeringTrim', 'failsafeTimeoutMs', 'name', 'color']
    for (const f of fields) {
      if (updates[f] !== undefined) allowed[f] = updates[f]
    }

    const car = await prisma.car.update({ where: { id: carId }, data: allowed })
    return NextResponse.json({ car })
  } catch (error: any) {
    console.error('Car update error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
