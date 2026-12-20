import { Navbar } from '@/components/navbar'
import { requireOperatorPage } from '@/lib/operator-guard'
import { DriveConsole } from './_components/drive-console'

export const dynamic = 'force-dynamic'

export default async function DrivePage() {
  await requireOperatorPage()
  return (
    <div className="min-h-screen">
      <Navbar />
      <DriveConsole />
    </div>
  )
}
