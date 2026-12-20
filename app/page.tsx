import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'

// racetrackcyborg.com is the operator's private control site — no public landing page.
export default async function HomePage() {
  const session = await auth()
  redirect((session?.user as any)?.role === 'OPERATOR' ? '/operator' : '/login')
}
