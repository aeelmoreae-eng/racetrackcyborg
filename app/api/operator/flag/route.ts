export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { operatorApiGuard } from '@/lib/operator-guard'
import { getFlagGirl, setFlagGirl } from '@/lib/flag-state'

export async function GET() {
  const denied = await operatorApiGuard()
  if (denied) return denied
  return NextResponse.json(getFlagGirl())
}

export async function POST(req: NextRequest) {
  const denied = await operatorApiGuard()
  if (denied) return denied
  try {
    const body = await req.json()
    return NextResponse.json(setFlagGirl({ flag: body?.flag, action: body?.action, message: body?.message }))
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
