'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Gamepad2, Radio, Battery, Wifi, Gauge, Car, StopCircle, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SteeringWheel } from './steering-wheel'
import { ServoBench } from './servo-bench'

interface CarOption {
  id: string
  name: string
  carNumber: number
  color: string
  isOnline: boolean
  isEnabled: boolean
}

interface Telemetry {
  battery: number
  rssi: number
  speed: number
  steeringAngle: number
  timestamp: number
}

export function DriveConsole() {
  const [cars, setCars] = useState<CarOption[]>([])
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null)
  const [throttle, setThrottle] = useState(0)
  const [steering, setSteering] = useState(0)
  const [telemetry, setTelemetry] = useState<Telemetry>({ battery: 100, rssi: -40, speed: 0, steeringAngle: 0, timestamp: 0 })
  const [connected, setConnected] = useState(false)
  const [eStop, setEStop] = useState(false)
  const [lapTime, setLapTime] = useState(0)
  const [lapRunning, setLapRunning] = useState(false)
  const [bestLap, setBestLap] = useState<number | null>(null)
  const [currentLap, setCurrentLap] = useState(1)
  const throttleRef = useRef(throttle)
  const steeringRef = useRef(steering)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lapIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const keysDown = useRef(new Set<string>())

  throttleRef.current = throttle
  steeringRef.current = steering

  // Fetch available cars
  useEffect(() => {
    fetch('/api/cars')
      .then(r => r.json())
      .then(d => {
        const list = d?.cars ?? []
        setCars(list)
        if (list.length > 0 && !selectedCarId) {
          setSelectedCarId(list[0]?.id ?? null)
        }
      })
      .catch(() => {})
  }, [])

  // Send commands at 100ms interval
  useEffect(() => {
    if (!selectedCarId || eStop) return

    intervalRef.current = setInterval(() => {
      fetch(`/api/car/${selectedCarId}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ throttle: throttleRef.current, steering: steeringRef.current }),
      })
        .then(r => r.json())
        .then(d => {
          if (d?.telemetry) {
            setTelemetry(d.telemetry)
            setConnected(true)
          }
        })
        .catch(() => setConnected(false))
    }, 100)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [selectedCarId, eStop])

  // Keyboard controls
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keysDown.current.add(e.key.toLowerCase())
    updateFromKeys()
  }, [])

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysDown.current.delete(e.key.toLowerCase())
    updateFromKeys()
  }, [])

  function updateFromKeys() {
    const keys = keysDown.current
    let t = 0
    let s = 0
    if (keys.has('w') || keys.has('arrowup')) t = 80
    if (keys.has('s') || keys.has('arrowdown')) t = -60
    if (keys.has('a') || keys.has('arrowleft')) s = -80
    if (keys.has('d') || keys.has('arrowright')) s = 80
    setThrottle(t)
    setSteering(s)
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  // Lap timer
  useEffect(() => {
    if (lapRunning) {
      lapIntervalRef.current = setInterval(() => {
        setLapTime(prev => prev + 100)
      }, 100)
    } else {
      if (lapIntervalRef.current) clearInterval(lapIntervalRef.current)
    }
    return () => { if (lapIntervalRef.current) clearInterval(lapIntervalRef.current) }
  }, [lapRunning])

  function handleEStop() {
    setEStop(true)
    setThrottle(0)
    setSteering(0)
    if (selectedCarId) {
      fetch(`/api/car/${selectedCarId}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ throttle: 0, steering: 0 }),
      }).catch(() => {})
    }
  }

  function handleLapToggle() {
    if (lapRunning) {
      setLapRunning(false)
      if (bestLap === null || lapTime < bestLap) {
        setBestLap(lapTime)
      }
      if (selectedCarId && lapTime > 0) {
        fetch('/api/laps', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ carId: selectedCarId, lapNumber: currentLap, timeMs: lapTime }),
        }).catch(() => {})
      }
      setCurrentLap(prev => prev + 1)
      setLapTime(0)
    } else {
      setLapTime(0)
      setLapRunning(true)
    }
  }

  function formatLapTime(ms: number) {
    const s = ms / 1000
    const mins = Math.floor(s / 60)
    const secs = (s % 60).toFixed(1)
    return mins > 0 ? `${mins}:${secs.padStart(4, '0')}` : `${secs}s`
  }

  const selectedCar = cars.find(c => c?.id === selectedCarId)

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            Driver Console
          </h1>
          <p className="text-sm text-muted-foreground">Control your RC car with steering wheels. WASD / arrow keys on desktop, touch on mobile.</p>
        </div>
        <div className={cn('flex items-center gap-2 px-3 py-1 rounded-full text-sm font-mono', connected ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive')}>
          <Radio className={cn('h-3.5 w-3.5', connected && 'animate-pulse')} />
          {connected ? 'CONNECTED' : 'OFFLINE'}
        </div>
      </div>

      {/* Car Selector */}
      <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2">
        {(cars ?? []).map((car: CarOption) => (
          <button
            key={car?.id}
            onClick={() => { setSelectedCarId(car?.id ?? null); setEStop(false) }}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
              selectedCarId === car?.id
                ? 'bg-primary/15 text-primary hud-border'
                : 'bg-card text-muted-foreground hover:bg-muted'
            )}
            style={{ boxShadow: 'var(--shadow-sm)' }}
          >
            <Car className="h-4 w-4" style={{ color: car?.color ?? '#00FF88' }} />
            #{car?.carNumber ?? 0} {car?.name ?? 'Car'}
            <span className={cn('w-2 h-2 rounded-full', car?.isOnline ? 'bg-green-500' : 'bg-muted-foreground/30')} />
          </button>
        ))}
      </div>

      {/* 5 Steering Wheels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Main Steering Wheel — large, center */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-xl p-6" style={{ boxShadow: 'var(--shadow-md)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Gamepad2 className="h-5 w-5 text-primary" />
              <span className="font-display font-semibold">Steering Control</span>
              <span className="ml-auto font-mono text-primary text-lg">{steering}°</span>
            </div>
            <div className="flex justify-center">
              <SteeringWheel
                value={eStop ? 0 : steering}
                onChange={(v) => !eStop && setSteering(v)}
                size={280}
                color="#00FF88"
                label="STEERING"
                min={-100}
                max={100}
              />
            </div>
          </div>
        </div>

        {/* Telemetry + Car Info */}
        <div className="space-y-4">
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-md)' }}>
            <h3 className="font-display font-semibold mb-3 text-sm">Telemetry HUD</h3>
            <div className="space-y-3">
              <TelemetryBar icon={Battery} label="Battery" value={`${telemetry?.battery?.toFixed?.(1) ?? '0'}%`} percent={telemetry?.battery ?? 0} color="primary" />
              <TelemetryBar icon={Wifi} label="Signal" value={`${telemetry?.rssi ?? 0} dBm`} percent={Math.min(100, Math.max(0, 100 + (telemetry?.rssi ?? 0)))} color="accent" />
              <TelemetryBar icon={Gauge} label="Speed" value={`${telemetry?.speed ?? 0}%`} percent={telemetry?.speed ?? 0} color="primary" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Angle</span>
                <span className="font-mono text-sm">{telemetry?.steeringAngle?.toFixed?.(0) ?? '0'}°</span>
              </div>
            </div>
          </div>

          {selectedCar && (
            <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
              <h3 className="font-display font-semibold mb-2 text-sm flex items-center gap-2">
                <Car className="h-4 w-4" style={{ color: selectedCar?.color ?? '#00FF88' }} />
                {selectedCar?.name ?? 'Car'}
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Number</span>
                  <span className="font-mono">#{selectedCar?.carNumber ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className={selectedCar?.isOnline ? 'text-primary' : 'text-muted-foreground'}>
                    {selectedCar?.isOnline ? 'Online' : 'Simulated'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row of 4 smaller steering wheels: Throttle, Brake, Trim, Sensitivity */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-xl p-4 flex flex-col items-center" style={{ boxShadow: 'var(--shadow-md)' }}>
          <span className="text-xs text-muted-foreground mb-2 font-medium">THROTTLE</span>
          <SteeringWheel
            value={eStop ? 0 : throttle}
            onChange={(v) => !eStop && setThrottle(v)}
            size={140}
            color="#00FF88"
            label={`${throttle}%`}
            min={0}
            max={100}
          />
        </div>

        <div className="bg-card rounded-xl p-4 flex flex-col items-center" style={{ boxShadow: 'var(--shadow-md)' }}>
          <span className="text-xs text-muted-foreground mb-2 font-medium">BRAKE</span>
          <SteeringWheel
            value={eStop ? 100 : Math.max(0, -throttle)}
            onChange={(v) => !eStop && setThrottle(-v)}
            size={140}
            color="#FF4444"
            label={`${Math.max(0, -throttle)}%`}
            min={0}
            max={100}
          />
        </div>

        <div className="bg-card rounded-xl p-4 flex flex-col items-center" style={{ boxShadow: 'var(--shadow-md)' }}>
          <span className="text-xs text-muted-foreground mb-2 font-medium">SPEED</span>
          <SteeringWheel
            value={telemetry?.speed ?? 0}
            onChange={() => {}}
            size={140}
            color="#00D4FF"
            label={`${telemetry?.speed ?? 0}%`}
            min={0}
            max={100}
            readOnly
          />
        </div>

        <div className="bg-card rounded-xl p-4 flex flex-col items-center" style={{ boxShadow: 'var(--shadow-md)' }}>
          <span className="text-xs text-muted-foreground mb-2 font-medium">BATTERY</span>
          <SteeringWheel
            value={telemetry?.battery ?? 100}
            onChange={() => {}}
            size={140}
            color={(telemetry?.battery ?? 100) > 30 ? '#00FF88' : '#FF4444'}
            label={`${(telemetry?.battery ?? 100).toFixed?.(0) ?? '100'}%`}
            min={0}
            max={100}
            readOnly
          />
        </div>
      </div>

      {/* onlinespinart.com servo bench: 5 auxiliary servos (0-180°) */}
      <ServoBench carId={selectedCarId} carName={selectedCar ? `#${selectedCar.carNumber} ${selectedCar.name}` : undefined} />

      {/* E-Stop & Lap Timer */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={handleEStop}
          className={cn(
            'flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition-all',
            eStop
              ? 'bg-destructive text-destructive-foreground animate-pulse'
              : 'bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground'
          )}
          style={{ boxShadow: 'var(--shadow-md)' }}
        >
          <StopCircle className="h-6 w-6" />
          {eStop ? 'E-STOP ACTIVE' : 'EMERGENCY STOP'}
        </button>

        {eStop && (
          <button
            onClick={() => setEStop(false)}
            className="px-6 py-4 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors"
            style={{ boxShadow: 'var(--shadow-md)' }}
          >
            RESET
          </button>
        )}
      </div>

      {/* Lap Timer */}
      <div className="bg-card rounded-xl p-6 flex items-center gap-6" style={{ boxShadow: 'var(--shadow-md)' }}>
        <Timer className="h-6 w-6 text-primary" />
        <div>
          <p className="text-xs text-muted-foreground">Lap {currentLap}</p>
          <p className="font-mono text-2xl text-primary">{formatLapTime(lapTime)}</p>
        </div>
        {bestLap !== null && (
          <div className="border-l border-border pl-6">
            <p className="text-xs text-muted-foreground">Best</p>
            <p className="font-mono text-2xl text-accent">{formatLapTime(bestLap)}</p>
          </div>
        )}
        <button
          onClick={handleLapToggle}
          className={cn(
            'ml-auto px-6 py-2 rounded-lg font-semibold transition-colors',
            lapRunning
              ? 'bg-accent text-accent-foreground hover:bg-accent/90'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          )}
        >
          {lapRunning ? 'LAP' : 'START'}
        </button>
      </div>

      {/* Keyboard guide */}
      <div className="mt-6 bg-card rounded-xl p-5 hidden md:block" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <h3 className="font-display font-semibold mb-3 text-sm">Keyboard Controls</h3>
        <div className="flex items-center justify-center gap-6">
          <div className="grid grid-cols-3 gap-2 max-w-[160px]">
            <div />
            <div className="bg-muted rounded-lg p-2 text-center font-mono text-xs">W / ↑</div>
            <div />
            <div className="bg-muted rounded-lg p-2 text-center font-mono text-xs">A / ←</div>
            <div className="bg-muted rounded-lg p-2 text-center font-mono text-xs">S / ↓</div>
            <div className="bg-muted rounded-lg p-2 text-center font-mono text-xs">D / →</div>
          </div>
          <p className="text-xs text-muted-foreground">Hold keys for continuous input. Steering wheels also respond to drag/touch.</p>
        </div>
      </div>
    </div>
  )
}

function TelemetryBar({ icon: Icon, label, value, percent, color }: {
  icon: any
  label: string
  value: string
  percent: number
  color: string
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
          {label}
        </span>
        <span className="font-mono text-sm">{value}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-300', color === 'accent' ? 'bg-accent' : 'bg-primary')}
          style={{ width: `${Math.min(100, Math.max(0, percent ?? 0))}%` }}
        />
      </div>
    </div>
  )
}
