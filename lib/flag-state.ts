// In-memory state of the Cyborg Flag Girl, set by the operator and read by the
// flag-girl display (deepfake avatar renderer / raceonlinerccars.com viewer).

export const FLAGS = ['GREEN', 'YELLOW', 'RED', 'WHITE', 'BLUE', 'BLACK', 'CHECKERED', 'NONE'] as const
export type RaceFlag = (typeof FLAGS)[number]

export const ACTIONS = ['IDLE', 'WAVE', 'HOLD', 'COUNTDOWN', 'CELEBRATE'] as const
export type FlagAction = (typeof ACTIONS)[number]

export interface FlagGirlState {
  flag: RaceFlag
  action: FlagAction
  message: string
  updatedAt: number
}

const g = globalThis as unknown as { __flagGirl?: FlagGirlState }

export function getFlagGirl(): FlagGirlState {
  if (!g.__flagGirl) g.__flagGirl = { flag: 'NONE', action: 'IDLE', message: '', updatedAt: Date.now() }
  return g.__flagGirl
}

export function setFlagGirl(patch: Partial<Omit<FlagGirlState, 'updatedAt'>>): FlagGirlState {
  const cur = getFlagGirl()
  const next: FlagGirlState = {
    flag: patch.flag && (FLAGS as readonly string[]).includes(patch.flag) ? patch.flag : cur.flag,
    action: patch.action && (ACTIONS as readonly string[]).includes(patch.action) ? patch.action : cur.action,
    message: typeof patch.message === 'string' ? patch.message.slice(0, 140) : cur.message,
    updatedAt: Date.now(),
  }
  g.__flagGirl = next
  return next
}
