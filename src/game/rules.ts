import type { GameState, Gender, Player, WinLevel } from './types'

export const MIN_LEVEL = 1
export const MIN_BONUS = -99
export const MAX_BONUS = 99
export const MAX_NAME_LENGTH = 40
export const DEFAULT_WIN_LEVEL: WinLevel = 10

export function createDefaultState(): GameState {
  return { version: 1, winLevel: DEFAULT_WIN_LEVEL, players: [] }
}

export function cleanPlayerName(rawName: string): string | undefined {
  const cleanedName = rawName.trim().slice(0, MAX_NAME_LENGTH).trim()
  return cleanedName === '' ? undefined : cleanedName
}

function clampInteger(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

export function clampLevel(level: number, winLevel: number): number {
  return clampInteger(level, MIN_LEVEL, winLevel)
}

export function clampBonus(bonus: number): number {
  return clampInteger(bonus, MIN_BONUS, MAX_BONUS)
}

export function totalStrength(player: Player): number {
  return player.level + player.bonus
}

export function formatSignedBonus(bonus: number): string {
  return bonus > 0 ? `+${bonus}` : String(bonus)
}

export function isOneKillFromWinning(player: Player, winLevel: number): boolean {
  return player.level === winLevel - 1
}

// Bonus never counts toward winning: only level does (see AGENTS.md, Game rules).
export function findWinner(state: GameState): Player | undefined {
  return state.players.find((player) => player.level >= state.winLevel)
}

// Lowering the win level must not silently clamp anyone who is already past it.
export function canSelectWinLevel(state: GameState, winLevel: WinLevel): boolean {
  return state.players.every((player) => player.level < winLevel)
}

function updatePlayer(
  state: GameState,
  playerId: string,
  update: (player: Player) => Player,
): GameState {
  if (!state.players.some((player) => player.id === playerId)) return state
  return {
    ...state,
    players: state.players.map((player) => (player.id === playerId ? update(player) : player)),
  }
}

export function addPlayer(state: GameState, rawName: string, gender: Gender): GameState {
  const name = cleanPlayerName(rawName)
  if (name === undefined) return state
  const newPlayer: Player = { id: crypto.randomUUID(), name, gender, level: MIN_LEVEL, bonus: 0 }
  return { ...state, players: [...state.players, newPlayer] }
}

export function renamePlayer(state: GameState, playerId: string, rawName: string): GameState {
  const name = cleanPlayerName(rawName)
  if (name === undefined) return state
  return updatePlayer(state, playerId, (player) => ({ ...player, name }))
}

export function setPlayerGender(state: GameState, playerId: string, gender: Gender): GameState {
  return updatePlayer(state, playerId, (player) => ({ ...player, gender }))
}

export function changeLevel(state: GameState, playerId: string, delta: number): GameState {
  if (!Number.isFinite(delta)) return state
  return updatePlayer(state, playerId, (player) => ({
    ...player,
    level: clampLevel(player.level + delta, state.winLevel),
  }))
}

export function changeBonus(state: GameState, playerId: string, delta: number): GameState {
  if (!Number.isFinite(delta)) return state
  return updatePlayer(state, playerId, (player) => ({
    ...player,
    bonus: clampBonus(player.bonus + delta),
  }))
}

export function removePlayer(state: GameState, playerId: string): GameState {
  return { ...state, players: state.players.filter((player) => player.id !== playerId) }
}

export function setWinLevel(state: GameState, winLevel: WinLevel): GameState {
  if (!canSelectWinLevel(state, winLevel)) return state
  return { ...state, winLevel }
}

export function rematch(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((player) => ({ ...player, level: MIN_LEVEL, bonus: 0 })),
  }
}

export function startNewGame(state: GameState): GameState {
  return { ...state, players: [] }
}
