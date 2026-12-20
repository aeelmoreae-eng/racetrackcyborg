import { Navbar } from '@/components/navbar'
import { requireOperatorPage } from '@/lib/operator-guard'
import { FlagGirlConsole } from './_components/flag-girl-console'

export const dynamic = 'force-dynamic'

export default async function FlagGirlPage() {
  await requireOperatorPage()
  return (
    <div className="min-h-screen">
      <Navbar />
      <FlagGirlConsole />
    </div>
  )
}
