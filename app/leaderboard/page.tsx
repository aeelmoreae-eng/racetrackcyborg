import { Navbar } from '@/components/navbar'
import { requireOperatorPage } from '@/lib/operator-guard'
import { LeaderboardList } from './_components/leaderboard-list'

export const dynamic = 'force-dynamic'

export default async function LeaderboardPage() {
  await requireOperatorPage()
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-[1200px] px-4 py-10">
        <h1 className="font-display text-3xl font-bold tracking-tight mb-2">Leaderboard</h1>
        <p className="text-muted-foreground mb-8">Fastest lap times across all drivers and sessions.</p>
        <LeaderboardList />
      </div>
    </div>
  )
}
