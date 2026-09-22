export const WIN_LEVELS = [10, 20] as const
export type WinLevel = (typeof WIN_LEVELS)[number]

export type Gender = 'M' | 'F'

export interface Player {
  id: string
  name: string
  gender: Gender
  level: number
  bonus: number
}

export interface GameState {
  version: 1
  winLevel: WinLevel
  players: Player[]
}

export const STORAGE_KEY = 'munchkin:v1'
