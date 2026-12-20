'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Trophy, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface LapEntry {
  driverName: string
  carName: string
  timeMs: number
  lapNumber: number
}

export function LeaderboardPreview() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const [laps, setLaps] = useState<LapEntry[]>([])

  useEffect(() => {
    fetch('/api/leaderboard?limit=5')
      .then(r => r.json())
      .then(d => setLaps(d?.laps ?? []))
      .catch(() => {})
  }, [])

  function formatTime(ms: number) {
    const s = ms / 1000
    const mins = Math.floor(s / 60)
    const secs = (s % 60).toFixed(3)
    return mins > 0 ? `${mins}:${secs.padStart(6, '0')}` : `${secs}s`
  }

  return (
    <section ref={ref} className="py-20 bg-muted/30">
      <div className="mx-auto max-w-[1200px] px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-10"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
            <Trophy className="inline h-8 w-8 text-primary mr-2 -mt-1" />
            Leaderboard
          </h2>
          <p className="text-muted-foreground">Fastest lap times across all sessions.</p>
        </motion.div>

        <div className="max-w-2xl mx-auto space-y-3">
          {(laps?.length ?? 0) > 0 ? laps.map((lap: LapEntry, i: number) => (
            <motion.div
              key={`${lap.driverName}-${i}`}
              initial={{ opacity: 0, x: -20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 bg-card rounded-xl p-4 hover:shadow-md transition-shadow"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <span className="font-mono text-2xl font-bold text-primary w-8 text-center">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{lap?.driverName ?? 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">{lap?.carName ?? 'Car'} · Lap {lap?.lapNumber ?? 0}</p>
              </div>
              <div className="flex items-center gap-1 font-mono text-lg text-primary">
                <Clock className="h-4 w-4" />
                {formatTime(lap?.timeMs ?? 0)}
              </div>
            </motion.div>
          )) : (
            <div className="text-center text-muted-foreground py-8">
              No lap times recorded yet. Be the first to race!
            </div>
          )}
        </div>

        <div className="text-center mt-8">
          <Link href="/leaderboard" className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-card text-foreground font-medium hover:bg-muted transition-colors" style={{ boxShadow: 'var(--shadow-sm)' }}>
            View Full Leaderboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
