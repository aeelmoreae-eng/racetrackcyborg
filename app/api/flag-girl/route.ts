export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { getFlagGirl } from '@/lib/flag-state'

// Read-only feed polled by the Cyborg Flag Girl display / public race site.
// Changing the flag requires an operator session (POST /api/operator/flag).
export async function GET() {
  return NextResponse.json(getFlagGirl(), {
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' },
  })
}
