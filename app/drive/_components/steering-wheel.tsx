'use client'

import { useRef, useCallback, useEffect, useState } from 'react'

interface SteeringWheelProps {
  value: number
  onChange: (value: number) => void
  size?: number
  color?: string
  label?: string
  min?: number
  max?: number
  readOnly?: boolean
}

export function SteeringWheel({
  value = 0,
  onChange,
  size = 200,
  color = '#00FF88',
  label = '',
  min = -100,
  max = 100,
  readOnly = false,
}: SteeringWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const isDragging = useRef(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  // Map value to rotation angle: min -> -135°, max -> 135°
  const range = max - min
  const normalized = range === 0 ? 0.5 : (value - min) / range
  const angle = (normalized - 0.5) * 270 // -135 to +135 degrees

  const getValueFromAngle = useCallback((angleDeg: number) => {
    const clamped = Math.max(-135, Math.min(135, angleDeg))
    const norm = (clamped / 270) + 0.5
    return Math.round(min + norm * range)
  }, [min, range])

  const getAngleFromEvent = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return 0
    const rect = svg.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    return Math.atan2(dx, -dy) * (180 / Math.PI)
  }, [])

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (readOnly) return
    isDragging.current = true
    const angleDeg = getAngleFromEvent(clientX, clientY)
    onChange?.(getValueFromAngle(angleDeg))
  }, [readOnly, getAngleFromEvent, getValueFromAngle, onChange])

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging.current || readOnly) return
    const angleDeg = getAngleFromEvent(clientX, clientY)
    onChange?.(getValueFromAngle(angleDeg))
  }, [readOnly, getAngleFromEvent, getValueFromAngle, onChange])

  const handleEnd = useCallback(() => {
    isDragging.current = false
  }, [])

  useEffect(() => {
    if (!mounted) return
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) handleMove(t.clientX, t.clientY)
    }
    const onEnd = () => handleEnd()

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onEnd)
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onEnd)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onEnd)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onEnd)
    }
  }, [mounted, handleMove, handleEnd])

  const r = size / 2
  const outerR = r - 4
  const innerR = r * 0.55
  const spokeR = r * 0.72
  const hubR = r * 0.22

  // Arc for the value indicator
  const arcStartAngle = -135
  const arcEndAngle = angle
  const arcPath = describeArc(r, r, outerR - 8, arcStartAngle, arcEndAngle)

  // Tick marks
  const tickCount = 12
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const tickAngle = -135 + (270 / tickCount) * i
    const rad = (tickAngle * Math.PI) / 180
    const x1 = r + Math.sin(rad) * (outerR - 2)
    const y1 = r - Math.cos(rad) * (outerR - 2)
    const x2 = r + Math.sin(rad) * (outerR - 10)
    const y2 = r - Math.cos(rad) * (outerR - 10)
    return { x1, y1, x2, y2, major: i % 3 === 0 }
  })

  if (!mounted) {
    return <div style={{ width: size, height: size }} className="bg-muted/30 rounded-full animate-pulse" />
  }

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`select-none ${!readOnly ? 'cursor-grab active:cursor-grabbing' : ''}`}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        const t = e.touches[0]
        if (t) handleStart(t.clientX, t.clientY)
      }}
    >
      {/* Outer rim */}
      <circle cx={r} cy={r} r={outerR} fill="none" stroke="hsl(220,15%,22%)" strokeWidth={3} />

      {/* Tick marks */}
      {ticks.map((tick, i) => (
        <line
          key={i}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          stroke={tick.major ? 'hsl(220,10%,45%)' : 'hsl(220,10%,30%)'}
          strokeWidth={tick.major ? 2 : 1}
        />
      ))}

      {/* Value arc */}
      <path
        d={arcPath}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.8}
      />

      {/* Neon glow on arc */}
      <path
        d={arcPath}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.15}
        filter="url(#glow)"
      />

      {/* Wheel body — rotates with the value */}
      <g transform={`rotate(${angle}, ${r}, ${r})`}>
        {/* Outer wheel ring */}
        <circle cx={r} cy={r} r={spokeR} fill="none" stroke={color} strokeWidth={3} opacity={0.5} />

        {/* Three spokes */}
        {[0, 120, 240].map((spokeAngle) => {
          const rad = (spokeAngle * Math.PI) / 180
          const x2 = r + Math.sin(rad) * spokeR
          const y2 = r - Math.cos(rad) * spokeR
          return (
            <line
              key={spokeAngle}
              x1={r}
              y1={r}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth={3}
              opacity={0.6}
              strokeLinecap="round"
            />
          )
        })}

        {/* Center hub */}
        <circle cx={r} cy={r} r={hubR} fill="hsl(220,18%,14%)" stroke={color} strokeWidth={2} opacity={0.7} />

        {/* Top marker (reference dot) */}
        <circle
          cx={r}
          cy={r - spokeR + 6}
          r={4}
          fill={color}
          opacity={0.9}
        />
      </g>

      {/* Center label */}
      <text
        x={r}
        y={r + 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize={size < 160 ? 14 : 18}
        fontFamily="monospace"
        fontWeight="bold"
      >
        {label}
      </text>

      {/* Glow filter */}
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  )
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  if (Math.abs(endAngle - startAngle) < 0.5) return ''

  const startRad = ((startAngle - 90) * Math.PI) / 180
  const endRad = ((endAngle - 90) * Math.PI) / 180

  const x1 = cx + r * Math.cos(startRad)
  const y1 = cy + r * Math.sin(startRad)
  const x2 = cx + r * Math.cos(endRad)
  const y2 = cy + r * Math.sin(endRad)

  const diff = endAngle - startAngle
  const largeArc = Math.abs(diff) > 180 ? 1 : 0
  const sweep = diff > 0 ? 1 : 0

  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2} ${y2}`
}
