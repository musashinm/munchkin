import {
  DEFAULT_WIN_LEVEL,
  MIN_LEVEL,
  clampBonus,
  clampLevel,
  cleanPlayerName,
  createDefaultState,
} from './rules'
import { WIN_LEVELS, type GameState, type Gender, type Player, type WinLevel } from './types'

// localStorage is user-editable, so everything read back is untrusted (AGENTS.md, Persistence).

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeWinLevel(value: unknown): WinLevel {
  return WIN_LEVELS.find((winLevel) => winLevel === value) ?? DEFAULT_WIN_LEVEL
}

function normalizeGender(value: unknown): Gender {
  return value === 'F' ? 'F' : 'M'
}

function finiteNumberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function createUnusedId(usedIds: Set<string>): string {
  let id = crypto.randomUUID()
  while (usedIds.has(id)) id = crypto.randomUUID()
  return id
}

function normalizePlayer(
  value: unknown,
  winLevel: WinLevel,
  usedIds: Set<string>,
): Player | undefined {
  if (!isRecord(value) || typeof value.name !== 'string') return undefined
  const name = cleanPlayerName(value.name)
  if (name === undefined) return undefined

  const hasUsableId = typeof value.id === 'string' && value.id !== '' && !usedIds.has(value.id)
  const id = hasUsableId ? (value.id as string) : createUnusedId(usedIds)
  usedIds.add(id)

  return {
    id,
    name,
    gender: normalizeGender(value.gender),
    level: clampLevel(finiteNumberOr(value.level, MIN_LEVEL), winLevel),
    bonus: clampBonus(finiteNumberOr(value.bonus, 0)),
  }
}

export function normalizeState(input: unknown): GameState {
  if (!isRecord(input) || input.version !== 1) return createDefaultState()

  const winLevel = normalizeWinLevel(input.winLevel)
  const storedPlayers = Array.isArray(input.players) ? input.players : []
  const usedIds = new Set<string>()
  const players = storedPlayers.flatMap((storedPlayer: unknown) => {
    const player = normalizePlayer(storedPlayer, winLevel, usedIds)
    return player === undefined ? [] : [player]
  })

  return { version: 1, winLevel, players }
}

export function parseStoredState(raw: string): GameState {
  try {
    return normalizeState(JSON.parse(raw))
  } catch {
    return createDefaultState()
  }
}
