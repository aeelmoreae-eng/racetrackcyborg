export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, subject, message } = body ?? {}

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email and message are required' }, { status: 400 })
    }

    await prisma.contactSubmission.create({
      data: { name, email, subject: subject ?? '', message },
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('Contact error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
