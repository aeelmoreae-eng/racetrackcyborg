'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Crosshair, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'

const COUNT = 5
const CENTER = 90

function ServoDial({ angle }: { angle: number }) {
  // Half-circle dial: 0° on the left, 180° on the right (same layout as onlinespinart.com)
  const r = 46
  const cx = 60
  const cy = 60
  const rad = Math.PI - (angle / 180) * Math.PI
  const nx = cx + Math.cos(rad) * (r - 10)
  const ny = cy - Math.sin(rad) * (r - 10)
  const ex = cx + Math.cos(rad) * r
  const ey = cy - Math.sin(rad) * r
  const ticks = [0, 45, 90, 135, 180]
  return (
    <svg viewBox="0 0 120 72" className="w-[120px] h-[72px]" aria-hidden>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="hsl(var(--muted))" strokeWidth="7" strokeLinecap="round" />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="#00D4FF" strokeWidth="7" strokeLinecap="round" />
      {ticks.map(t => {
        const a = Math.PI - (t / 180) * Math.PI
        return (
          <line key={t} x1={cx + Math.cos(a) * (r + 7)} y1={cy - Math.sin(a) * (r + 7)} x2={cx + Math.cos(a) * (r + 12)} y2={cy - Math.sin(a) * (r + 12)}
            stroke={t === 90 ? '#00FF88' : 'hsl(var(--muted-foreground))'} strokeWidth="2" strokeLinecap="round" />
        )
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#00FF88" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all 120ms ease-out' }} />
      <circle cx={cx} cy={cy} r="4" fill="hsl(var(--background))" stroke="#00FF88" strokeWidth="2.5" />
    </svg>
  )
}

export function ServoBench({ carId, carName }: { carId: string | null; carName?: string }) {
  const [servos, setServos] = useState<number[]>(Array(COUNT).fill(CENTER))
  const [status, setStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting')
  const sendTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!carId) return
    setStatus('connecting')
    fetch(`/api/car/${carId}/servos`)
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d?.servos)) setServos(d.servos)
        setStatus('connected')
      })
      .catch(() => setStatus('offline'))
  }, [carId])

  function push(next: number[]) {
    setServos(next)
    if (!carId) return
    if (sendTimer.current) clearTimeout(sendTimer.current)
    sendTimer.current = setTimeout(() => {
      fetch(`/api/car/${carId}/servos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ servos: next }),
      })
        .then(r => { setStatus(r.ok ? 'connected' : 'offline') })
        .catch(() => setStatus('offline'))
    }, 60)
  }

  const setOne = (i: number, v: number) => push(servos.map((s, idx) => (idx === i ? v : s)))

  return (
    <section className="bg-card rounded-xl p-5 mb-6" style={{ boxShadow: 'var(--shadow-md)' }}>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Cpu className="h-5 w-5 text-accent" />
        <div>
          <h2 className="font-display font-semibold">RC Car Servos</h2>
          <p className="text-xs text-muted-foreground">Servo bench from onlinespinart.com · 5 auxiliary ESP32 channels{carName ? ` · ${carName}` : ''}</p>
        </div>
        <span className={cn(
          'ml-auto flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono',
          status === 'connected' ? 'bg-primary/10 text-primary' : status === 'connecting' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-destructive/10 text-destructive'
        )}>
          <span className={cn('w-2 h-2 rounded-full', status === 'connected' ? 'bg-primary' : status === 'connecting' ? 'bg-yellow-400 animate-pulse' : 'bg-destructive')} />
          {status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting' : 'Offline'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {servos.map((angle, i) => (
          <div key={i} className="rounded-lg bg-muted/40 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Servo {i + 1}</p>
                <p className="font-mono text-3xl font-bold text-foreground leading-none mt-1">{angle}<span className="text-primary text-lg align-top">°</span></p>
              </div>
              <button
                onClick={() => setOne(i, CENTER)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-background/60 hover:bg-background text-muted-foreground hover:text-foreground transition-colors"
                aria-label={`Reset servo ${i + 1} to 90 degrees`}
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
            <div className="flex justify-center my-2"><ServoDial angle={angle} /></div>
            <input
              type="range"
              min={0}
              max={180}
              value={angle}
              onChange={e => setOne(i, Number(e.target.value))}
              className="w-full accent-[#00D4FF] cursor-pointer"
              aria-label={`Servo ${i + 1} angle`}
            />
            <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
              <span>0°</span><span>90°</span><span>180°</span>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => push(Array(COUNT).fill(CENTER))}
        className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent/15 text-accent font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Crosshair className="h-4 w-4" /> Center all servos
      </button>
    </section>
  )
}
