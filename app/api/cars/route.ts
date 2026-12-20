export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const cars = await prisma.car.findMany({
      where: { isEnabled: true },
      orderBy: { carNumber: 'asc' },
      select: { id: true, name: true, carNumber: true, color: true, isOnline: true, isEnabled: true, speedLimit: true, batteryLevel: true },
    })
    return NextResponse.json({ cars })
  } catch (error: any) {
    console.error('Cars fetch error:', error)
    return NextResponse.json({ cars: [] })
  }
}
