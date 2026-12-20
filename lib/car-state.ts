// In-memory state for real-time car commands and telemetry
// This avoids DB round-trips for sub-100ms command latency

export interface CarCommand {
  throttle: number  // -100..100
  steering: number  // -100..100
  timestamp: number
}

export interface CarTelemetry {
  battery: number
  rssi: number
  speed: number
  steeringAngle: number
  timestamp: number
}

export const SERVO_COUNT = 5
export const SERVO_CENTER = 90

interface CarState {
  command: CarCommand
  servos: number[] // auxiliary servo angles, 0..180 degrees (onlinespinart.com servo bench)
  telemetry: CarTelemetry
  simulated: boolean
  lastCommandAt: number
  lastTelemetryAt: number
}

const carStates = new Map<string, CarState>()

function defaultState(simulated = false): CarState {
  return {
    command: { throttle: 0, steering: 0, timestamp: Date.now() },
    servos: Array(SERVO_COUNT).fill(SERVO_CENTER),
    telemetry: { battery: 100, rssi: -40, speed: 0, steeringAngle: 0, timestamp: Date.now() },
    simulated,
    lastCommandAt: 0,
    lastTelemetryAt: Date.now(),
  }
}

export function getCarState(carId: string): CarState {
  if (!carStates.has(carId)) {
    carStates.set(carId, defaultState())
  }
  return carStates.get(carId)!
}

export function setCarCommand(carId: string, cmd: CarCommand) {
  const state = getCarState(carId)
  state.command = cmd
  state.lastCommandAt = Date.now()
}

export function setCarServos(carId: string, servos: number[]) {
  const state = getCarState(carId)
  state.servos = Array.from({ length: SERVO_COUNT }, (_, i) => {
    const v = Number(servos?.[i])
    return Number.isFinite(v) ? Math.round(Math.max(0, Math.min(180, v))) : state.servos[i] ?? SERVO_CENTER
  })
  return state.servos
}

export function setCarTelemetry(carId: string, tel: CarTelemetry) {
  const state = getCarState(carId)
  state.telemetry = tel
  state.lastTelemetryAt = Date.now()
}

export function initSimulatedCar(carId: string) {
  const prev = carStates.get(carId)
  const next = defaultState(true)
  if (prev) next.servos = prev.servos
  carStates.set(carId, next)
}

export function isSimulated(carId: string): boolean {
  return getCarState(carId).simulated
}

export function getAllCarStates(): Map<string, CarState> {
  return carStates
}

// Simulate telemetry based on current commands
export function tickSimulation(carId: string) {
  const state = getCarState(carId)
  if (!state.simulated) return

  const cmd = state.command
  const prevTel = state.telemetry

  const speed = Math.abs(cmd.throttle)
  const steeringAngle = cmd.steering * 0.45 // -45..45 degrees
  const battery = Math.max(0, prevTel.battery - 0.001 * speed)
  const rssi = -40 - Math.floor(Math.random() * 15)

  state.telemetry = {
    battery: Math.round(battery * 10) / 10,
    rssi,
    speed: Math.round(speed),
    steeringAngle: Math.round(steeringAngle),
    timestamp: Date.now(),
  }
  state.lastTelemetryAt = Date.now()
}
