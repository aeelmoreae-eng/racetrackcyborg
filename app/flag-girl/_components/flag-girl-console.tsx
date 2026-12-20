'use client'

import { useEffect, useState } from 'react'
import { Flag, Send, Radio } from 'lucide-react'
import { cn } from '@/lib/utils'

type FlagState = { flag: string; action: string; message: string; updatedAt: number }

const FLAG_OPTIONS: { id: string; label: string; meaning: string; swatch: string }[] = [
  { id: 'GREEN', label: 'Green', meaning: 'Race start / track clear', swatch: '#22c55e' },
  { id: 'YELLOW', label: 'Yellow', meaning: 'Caution — slow down', swatch: '#facc15' },
  { id: 'RED', label: 'Red', meaning: 'Stop the race', swatch: '#ef4444' },
  { id: 'WHITE', label: 'White', meaning: 'Final lap', swatch: '#f8fafc' },
  { id: 'BLUE', label: 'Blue', meaning: 'Faster car approaching', swatch: '#3b82f6' },
  { id: 'BLACK', label: 'Black', meaning: 'Driver to pit / penalty', swatch: '#0a0a0a' },
  { id: 'CHECKERED', label: 'Checkered', meaning: 'Race finished', swatch: 'repeating-conic-gradient(#fff 0 25%, #000 0 50%) 0 0/16px 16px' },
  { id: 'NONE', label: 'No Flag', meaning: 'Flag girl standing by', swatch: 'transparent' },
]

const ACTION_OPTIONS = [
  { id: 'IDLE', label: 'Idle' },
  { id: 'WAVE', label: 'Wave Flag' },
  { id: 'HOLD', label: 'Hold Flag Up' },
  { id: 'COUNTDOWN', label: 'Start Countdown' },
  { id: 'CELEBRATE', label: 'Celebrate Winner' },
]

export function FlagGirlConsole() {
  const [state, setState] = useState<FlagState | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/operator/flag')
      .then(r => r.json())
      .then(d => { setState(d); setMessage(d?.message ?? '') })
      .catch((e) => console.error('Flag state load failed', e))
  }, [])

  async function send(patch: Partial<FlagState>) {
    setBusy(true)
    try {
      const res = await fetch('/api/operator/flag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (res.ok) setState(await res.json())
    } catch (e) {
      console.error('Flag update failed', e)
    } finally {
      setBusy(false)
    }
  }

  const current = FLAG_OPTIONS.find(f => f.id === state?.flag) ?? FLAG_OPTIONS[FLAG_OPTIONS.length - 1]

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Flag className="h-6 w-6 text-primary" />
          Cyborg Flag Girl Control
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose the flag and what the flag girl does. The flag girl display reads this live from <code className="font-mono text-xs">/api/flag-girl</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-card rounded-xl p-6 hud-border" style={{ boxShadow: 'var(--shadow-md)' }}>
          <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5"><Radio className="h-3.5 w-3.5 text-primary" /> LIVE ON TRACK</p>
          <div className="aspect-[4/3] rounded-lg border border-border flex items-center justify-center mb-4" style={{ background: current.swatch }}>
            {current.id === 'NONE' && <span className="text-muted-foreground text-sm">Standing by</span>}
          </div>
          <p className="font-display text-xl font-bold">{current.label}</p>
          <p className="text-sm text-muted-foreground">{current.meaning}</p>
          <p className="mt-3 font-mono text-xs text-accent">Action: {state?.action ?? 'IDLE'}</p>
          {state?.message ? <p className="mt-1 text-sm">“{state.message}”</p> : null}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="font-display font-semibold mb-3">Flag</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {FLAG_OPTIONS.map(f => (
                <button
                  key={f.id}
                  disabled={busy}
                  onClick={() => send({ flag: f.id })}
                  className={cn('bg-card rounded-xl p-3 text-left transition-all hover:bg-muted disabled:opacity-60', state?.flag === f.id && 'hud-border')}
                  style={{ boxShadow: 'var(--shadow-sm)' }}
                >
                  <div className="h-8 rounded mb-2 border border-border" style={{ background: f.swatch }} />
                  <p className="text-sm font-semibold">{f.label}</p>
                  <p className="text-[11px] text-muted-foreground leading-tight">{f.meaning}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold mb-3">Flag Girl Action</h2>
            <div className="flex flex-wrap gap-2">
              {ACTION_OPTIONS.map(a => (
                <button
                  key={a.id}
                  disabled={busy}
                  onClick={() => send({ action: a.id })}
                  className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60',
                    state?.action === a.id ? 'bg-primary/15 text-primary' : 'bg-card text-muted-foreground hover:bg-muted')}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold mb-3">Announcement</h2>
            <form onSubmit={e => { e.preventDefault(); send({ message }) }} className="flex gap-2">
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                maxLength={140}
                placeholder="e.g. Drivers, start your engines!"
                className="flex-1 px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              />
              <button type="submit" disabled={busy} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60">
                <Send className="h-4 w-4" /> Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
