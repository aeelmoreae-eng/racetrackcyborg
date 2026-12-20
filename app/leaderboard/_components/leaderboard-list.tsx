'use client'

import { useEffect, useState } from 'react'
import { Trophy, Clock, Car, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LapEntry {
  driverName: string
  carName: string
  carNumber: number
  timeMs: number
  lapNumber: number
  createdAt: string
}

export function LeaderboardList() {
  const [laps, setLaps] = useState<LapEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/leaderboard?limit=50')
      .then(r => r.json())
      .then(d => setLaps(d?.laps ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function formatTime(ms: number) {
    const s = ms / 1000
    const mins = Math.floor(s / 60)
    const secs = (s % 60).toFixed(3)
    return mins > 0 ? `${mins}:${secs.padStart(6, '0')}` : `${secs}s`
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-card rounded-xl p-4 h-16 animate-pulse" />
        ))}
      </div>
    )
  }

  if ((laps?.length ?? 0) === 0) {
    return (
      <div className="text-center text-muted-foreground py-16">
        <Trophy className="h-12 w-12 mx-auto mb-4 opacity-30" />
        <p>No lap times recorded yet. Be the first to race!</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {laps.map((lap: LapEntry, i: number) => (
        <div
          key={`${lap.driverName}-${lap.timeMs}-${i}`}
          className={cn(
            'flex items-center gap-4 bg-card rounded-xl p-4 transition-shadow hover:shadow-md',
            i === 0 && 'hud-border neon-glow'
          )}
          style={{ boxShadow: 'var(--shadow-sm)' }}
        >
          <span className={cn(
            'font-mono text-2xl font-bold w-10 text-center',
            i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-muted-foreground'
          )}>
            {i + 1}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              {lap?.driverName ?? 'Unknown Driver'}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Car className="h-3 w-3" />
              #{lap?.carNumber ?? 0} {lap?.carName ?? ''} · Lap {lap?.lapNumber ?? 0}
            </p>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-lg text-primary">
            <Clock className="h-4 w-4" />
            {formatTime(lap?.timeMs ?? 0)}
          </div>
        </div>
      ))}
    </div>
  )
}
