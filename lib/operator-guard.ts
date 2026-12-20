import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'

/** Page guard: only signed-in OPERATOR accounts may view operator pages. */
export async function requireOperatorPage() {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    redirect('/login')
  }
  return session
}

/** API guard: returns a 401 response when the caller is not an operator, otherwise null. */
export async function operatorApiGuard() {
  const session = await auth()
  if (!session?.user || (session.user as any)?.role !== 'OPERATOR') {
    return NextResponse.json({ error: 'Operator access only' }, { status: 401 })
  }
  return null
}
