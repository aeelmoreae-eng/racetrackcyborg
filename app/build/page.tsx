import { Navbar } from '@/components/navbar'
import { requireOperatorPage } from '@/lib/operator-guard'
import { BuildContent } from './_components/build-content'

export const dynamic = 'force-dynamic'

export default async function BuildPage() {
  await requireOperatorPage()
  return (
    <div className="min-h-screen">
      <Navbar />
      <BuildContent />
    </div>
  )
}
