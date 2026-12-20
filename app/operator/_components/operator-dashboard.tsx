'use client'

import { useState, useEffect } from 'react'
import { Shield, Car, Users, Timer, Settings, AlertTriangle, StopCircle, Play, Square, Trophy, Radio, Gauge, Battery, Wifi } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CarData {
  id: string
  name: string
  carNumber: number
  color: string
  isOnline: boolean
  isEnabled: boolean
  speedLimit: number
  batteryLevel: number | null
  rssi: number | null
  deviceToken: string
  steeringCenter: number
  steeringMin: number
  steeringMax: number
  steeringTrim: number
  failsafeTimeoutMs: number
  esp32DeviceId: string | null
}

interface SessionData {
  id: string
  driverName: string | null
  carId: string
  status: string
  startedAt: string | null
  car: { name: string; carNumber: number }
}

export function OperatorDashboard() {
  const [cars, setCars] = useState<CarData[]>([])
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [activeTab, setActiveTab] = useState<'fleet' | 'sessions' | 'config'>('fleet')
  const [selectedCar, setSelectedCar] = useState<CarData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  async function fetchData() {
    try {
      const [carsRes, sessionsRes] = await Promise.all([
        fetch('/api/operator/cars'),
        fetch('/api/operator/sessions'),
      ])
      const carsData = await carsRes.json()
      const sessionsData = await sessionsRes.json()
      setCars(carsData?.cars ?? [])
      setSessions(sessionsData?.sessions ?? [])
    } catch {
    } finally {
      setLoading(false)
    }
  }

  async function updateCarSetting(carId: string, field: string, value: any) {
    try {
      await fetch('/api/operator/cars', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carId, [field]: value }),
      })
      fetchData()
    } catch {}
  }

  async function eStopAll() {
    try {
      await fetch('/api/operator/estop', { method: 'POST' })
      fetchData()
    } catch {}
  }

  const onlineCars = (cars ?? []).filter((c: CarData) => c?.isOnline)
  const activeSessions = (sessions ?? []).filter((s: SessionData) => s?.status === 'ACTIVE')

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Operator Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">Manage cars, sessions, and track operations.</p>
        </div>
        <button
          onClick={eStopAll}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-destructive text-destructive-foreground font-bold hover:bg-destructive/90 transition-colors"
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          <StopCircle className="h-5 w-5" />
          E-STOP ALL
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Car} label="Total Cars" value={cars?.length ?? 0} />
        <StatCard icon={Radio} label="Online" value={onlineCars?.length ?? 0} color="primary" />
        <StatCard icon={Users} label="Active Sessions" value={activeSessions?.length ?? 0} color="accent" />
        <StatCard icon={Timer} label="Sessions Today" value={sessions?.length ?? 0} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(['fleet', 'sessions', 'config'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
              activeTab === tab ? 'bg-primary/15 text-primary' : 'bg-card text-muted-foreground hover:bg-muted'
            )}
          >
            {tab === 'fleet' ? 'Car Fleet' : tab === 'sessions' ? 'Sessions' : 'Car Config'}
          </button>
        ))}
      </div>

      {/* Fleet Tab */}
      {activeTab === 'fleet' && (
        <div className="space-y-3">
          {(cars ?? []).map((car: CarData) => (
            <div key={car?.id} className="bg-card rounded-xl p-5 flex items-center gap-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${car?.color ?? '#00FF88'}20` }}>
                <Car className="h-5 w-5" style={{ color: car?.color ?? '#00FF88' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">#{car?.carNumber ?? 0} {car?.name ?? 'Car'}</p>
                <p className="text-xs text-muted-foreground font-mono">Token: {car?.deviceToken?.slice(0, 8) ?? ''}...</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Battery className="h-3.5 w-3.5" />
                  {car?.batteryLevel?.toFixed?.(0) ?? '?'}%
                </span>
                <span className="flex items-center gap-1">
                  <Wifi className="h-3.5 w-3.5" />
                  {car?.rssi ?? '?'} dBm
                </span>
                <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', car?.isOnline ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground')}>
                  {car?.isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground">Speed Limit</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={car?.speedLimit ?? 100}
                  onChange={e => updateCarSetting(car?.id ?? '', 'speedLimit', Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded bg-muted border border-border text-sm text-center font-mono"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
              <button
                onClick={() => updateCarSetting(car?.id ?? '', 'isEnabled', !car?.isEnabled)}
                className={cn('px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                  car?.isEnabled ? 'bg-primary/15 text-primary' : 'bg-destructive/15 text-destructive'
                )}
              >
                {car?.isEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <div className="space-y-3">
          {(sessions ?? []).length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
              No sessions yet.
            </div>
          ) : (
            (sessions ?? []).map((s: SessionData) => (
              <div key={s?.id} className="bg-card rounded-xl p-5 flex items-center gap-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <div className="flex-1">
                  <p className="font-semibold">{s?.driverName ?? 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">Car: #{s?.car?.carNumber ?? 0} {s?.car?.name ?? ''}</p>
                </div>
                <span className={cn('px-3 py-1 rounded-full text-xs font-medium',
                  s?.status === 'ACTIVE' ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                )}>
                  {s?.status ?? 'UNKNOWN'}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Config Tab */}
      {activeTab === 'config' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Select a car to configure servo calibration, trim, and failsafe settings.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Car selector */}
            <div className="space-y-2">
              {(cars ?? []).map((car: CarData) => (
                <button
                  key={car?.id}
                  onClick={() => setSelectedCar(car)}
                  className={cn(
                    'w-full text-left bg-card rounded-xl p-4 transition-all',
                    selectedCar?.id === car?.id ? 'hud-border' : 'hover:bg-muted'
                  )}
                  style={{ boxShadow: 'var(--shadow-sm)' }}
                >
                  <span className="font-semibold">#{car?.carNumber ?? 0} {car?.name ?? 'Car'}</span>
                </button>
              ))}
            </div>

            {/* Config form */}
            {selectedCar && (
              <div className="bg-card rounded-xl p-6" style={{ boxShadow: 'var(--shadow-md)' }}>
                <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
                  <Settings className="h-4 w-4 text-primary" />
                  #{selectedCar?.carNumber ?? 0} {selectedCar?.name ?? 'Car'} Config
                </h3>
                <div className="space-y-3">
                  <ConfigField label="Steering Center" value={selectedCar?.steeringCenter ?? 90} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'steeringCenter', v)} />
                  <ConfigField label="Steering Min" value={selectedCar?.steeringMin ?? 45} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'steeringMin', v)} />
                  <ConfigField label="Steering Max" value={selectedCar?.steeringMax ?? 135} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'steeringMax', v)} />
                  <ConfigField label="Steering Trim" value={selectedCar?.steeringTrim ?? 0} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'steeringTrim', v)} />
                  <ConfigField label="Failsafe Timeout (ms)" value={selectedCar?.failsafeTimeoutMs ?? 500} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'failsafeTimeoutMs', v)} />
                  <ConfigField label="Speed Limit %" value={selectedCar?.speedLimit ?? 100} onSave={v => updateCarSetting(selectedCar?.id ?? '', 'speedLimit', v)} />
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground">Device Token (for ESP32 firmware):</p>
                    <code className="text-xs font-mono bg-muted px-2 py-1 rounded block mt-1 break-all">{selectedCar?.deviceToken ?? ''}</code>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color?: string }) {
  return (
    <div className="bg-card rounded-xl p-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn('h-4 w-4', color === 'primary' ? 'text-primary' : color === 'accent' ? 'text-accent' : 'text-muted-foreground')} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="font-mono text-2xl font-bold">{value}</p>
    </div>
  )
}

function ConfigField({ label, value, onSave }: { label: string; value: number; onSave: (v: number) => void }) {
  const [val, setVal] = useState(value)
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm text-muted-foreground flex-1">{label}</label>
      <input
        type="number"
        value={val}
        onChange={e => setVal(Number(e.target.value))}
        onBlur={() => onSave(val)}
        className="w-20 px-2 py-1 rounded bg-muted border border-border text-sm text-center font-mono"
      />
    </div>
  )
}
