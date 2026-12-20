import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { OperatorDashboard } from './_components/operator-dashboard'

export default async function OperatorPage() {
  const session = await auth()
  if (!session?.user) {
    redirect('/login')
  }
  if ((session.user as any)?.role !== 'OPERATOR') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <OperatorDashboard />
    </div>
  )
}
