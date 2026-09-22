import { describe, expect, it } from 'vitest'

import {
  MAX_NAME_LENGTH,
  addPlayer,
  canSelectWinLevel,
  changeBonus,
  changeLevel,
  cleanPlayerName,
  createDefaultState,
  findWinner,
  formatSignedBonus,
  isOneKillFromWinning,
  rematch,
  removePlayer,
  renamePlayer,
  setPlayerGender,
  setWinLevel,
  startNewGame,
  totalStrength,
} from '../rules'
import type { GameState, Player, WinLevel } from '../types'

function makePlayer(overrides: Partial<Player> = {}): Player {
  return { id: 'player-1', name: 'Ana', gender: 'F', level: 1, bonus: 0, ...overrides }
}

function makeState(players: Player[], winLevel: WinLevel = 10): GameState {
  return { version: 1, winLevel, players }
}

describe('createDefaultState', () => {
  it('starts an empty game at win level 10', () => {
    expect(createDefaultState()).toEqual({ version: 1, winLevel: 10, players: [] })
  })
})

describe('cleanPlayerName', () => {
  it('trims surrounding whitespace', () => {
    expect(cleanPlayerName('  Ana  ')).toBe('Ana')
  })

  it('rejects empty and whitespace-only names', () => {
    expect(cleanPlayerName('')).toBeUndefined()
    expect(cleanPlayerName('   ')).toBeUndefined()
  })

  it('cuts names to the maximum length', () => {
    expect(cleanPlayerName('x'.repeat(MAX_NAME_LENGTH + 10))).toHaveLength(MAX_NAME_LENGTH)
  })
})

describe('addPlayer', () => {
  it('appends a level 1, bonus 0 player with a trimmed name and an id', () => {
    const nextState = addPlayer(createDefaultState(), '  Kleber ', 'M')
    expect(nextState.players).toHaveLength(1)
    expect(nextState.players[0]).toMatchObject({ name: 'Kleber', gender: 'M', level: 1, bonus: 0 })
    expect(nextState.players[0]?.id).toEqual(expect.any(String))
  })

  it('keeps insertion order', () => {
    const withAna = addPlayer(createDefaultState(), 'Ana', 'F')
    const withBoth = addPlayer(withAna, 'Paulo', 'M')
    expect(withBoth.players.map((player) => player.name)).toEqual(['Ana', 'Paulo'])
  })

  it('ignores a blank name', () => {
    const state = createDefaultState()
    expect(addPlayer(state, '   ', 'M')).toBe(state)
  })
})

describe('renamePlayer', () => {
  it('stores the trimmed name', () => {
    const state = makeState([makePlayer()])
    expect(renamePlayer(state, 'player-1', ' Cristina ').players[0]?.name).toBe('Cristina')
  })

  it('ignores a blank name', () => {
    const state = makeState([makePlayer()])
    expect(renamePlayer(state, 'player-1', '  ')).toBe(state)
  })
})

describe('setPlayerGender', () => {
  it('changes only the given player', () => {
    const state = makeState([makePlayer(), makePlayer({ id: 'player-2', gender: 'M' })])
    const nextState = setPlayerGender(state, 'player-1', 'M')
    expect(nextState.players.map((player) => player.gender)).toEqual(['M', 'M'])
  })
})

describe('changeLevel', () => {
  it('steps the level', () => {
    const state = makeState([makePlayer({ level: 4 })])
    expect(changeLevel(state, 'player-1', 1).players[0]?.level).toBe(5)
    expect(changeLevel(state, 'player-1', -1).players[0]?.level).toBe(3)
  })

  it('never goes below 1 or above the win level', () => {
    expect(
      changeLevel(makeState([makePlayer({ level: 1 })]), 'player-1', -1).players[0]?.level,
    ).toBe(1)
    expect(
      changeLevel(makeState([makePlayer({ level: 10 })]), 'player-1', 1).players[0]?.level,
    ).toBe(10)
    expect(
      changeLevel(makeState([makePlayer({ level: 19 })], 20), 'player-1', 1).players[0]?.level,
    ).toBe(20)
  })

  it('returns the same state for an unknown player id', () => {
    const state = makeState([makePlayer()])
    expect(changeLevel(state, 'missing', 1)).toBe(state)
  })

  it('returns the same state for a non-finite delta', () => {
    const state = makeState([makePlayer()])
    expect(changeLevel(state, 'player-1', Number.NaN)).toBe(state)
    expect(changeLevel(state, 'player-1', Number.POSITIVE_INFINITY)).toBe(state)
    expect(changeLevel(state, 'player-1', Number.NEGATIVE_INFINITY)).toBe(state)
  })
})

describe('changeBonus', () => {
  it('steps the bonus in both directions, including below zero', () => {
    const state = makeState([makePlayer({ bonus: 0 })])
    expect(changeBonus(state, 'player-1', -1).players[0]?.bonus).toBe(-1)
    expect(changeBonus(state, 'player-1', 1).players[0]?.bonus).toBe(1)
  })

  it('clamps to -99 and 99', () => {
    expect(
      changeBonus(makeState([makePlayer({ bonus: 99 })]), 'player-1', 1).players[0]?.bonus,
    ).toBe(99)
    expect(
      changeBonus(makeState([makePlayer({ bonus: -99 })]), 'player-1', -1).players[0]?.bonus,
    ).toBe(-99)
  })

  it('returns the same state for a non-finite delta', () => {
    const state = makeState([makePlayer()])
    expect(changeBonus(state, 'player-1', Number.NaN)).toBe(state)
    expect(changeBonus(state, 'player-1', Number.POSITIVE_INFINITY)).toBe(state)
    expect(changeBonus(state, 'player-1', Number.NEGATIVE_INFINITY)).toBe(state)
  })
})

describe('removePlayer', () => {
  it('removes only the given player', () => {
    const state = makeState([makePlayer(), makePlayer({ id: 'player-2', name: 'Paulo' })])
    expect(removePlayer(state, 'player-1').players.map((player) => player.id)).toEqual(['player-2'])
  })
})

describe('totalStrength and formatSignedBonus', () => {
  it('adds level and bonus', () => {
    expect(totalStrength(makePlayer({ level: 7, bonus: -2 }))).toBe(5)
  })

  it('prefixes positive bonuses with a plus sign', () => {
    expect(formatSignedBonus(2)).toBe('+2')
    expect(formatSignedBonus(0)).toBe('0')
    expect(formatSignedBonus(-1)).toBe('-1')
  })
})

describe('isOneKillFromWinning', () => {
  it('is true exactly one level below the win level', () => {
    expect(isOneKillFromWinning(makePlayer({ level: 9 }), 10)).toBe(true)
    expect(isOneKillFromWinning(makePlayer({ level: 8 }), 10)).toBe(false)
    expect(isOneKillFromWinning(makePlayer({ level: 10 }), 10)).toBe(false)
    expect(isOneKillFromWinning(makePlayer({ level: 19 }), 20)).toBe(true)
  })
})

describe('findWinner', () => {
  it('returns the first player whose level reached the win level', () => {
    const state = makeState([
      makePlayer({ id: 'a', level: 5 }),
      makePlayer({ id: 'b', level: 10 }),
      makePlayer({ id: 'c', level: 10 }),
    ])
    expect(findWinner(state)?.id).toBe('b')
  })

  it('ignores bonus', () => {
    expect(findWinner(makeState([makePlayer({ level: 9, bonus: 5 })]))).toBeUndefined()
  })
})

describe('win level selection', () => {
  it('blocks 10 while any player is above level 9', () => {
    const state = makeState([makePlayer({ level: 12 })], 20)
    expect(canSelectWinLevel(state, 10)).toBe(false)
    expect(setWinLevel(state, 10)).toBe(state)
  })

  it('allows 10 when everyone is at level 9 or below', () => {
    const state = makeState([makePlayer({ level: 9 })], 20)
    expect(setWinLevel(state, 10).winLevel).toBe(10)
  })

  it('always allows 20', () => {
    const state = makeState([makePlayer({ level: 10 })], 10)
    expect(setWinLevel(state, 20).winLevel).toBe(20)
  })
})

describe('rematch and startNewGame', () => {
  const state = makeState(
    [
      makePlayer({ level: 10, bonus: 4 }),
      makePlayer({ id: 'player-2', name: 'Paulo', level: 6, bonus: -2 }),
    ],
    20,
  )

  it('rematch keeps players and win level, resets level and bonus', () => {
    const nextState = rematch(state)
    expect(nextState.winLevel).toBe(20)
    expect(
      nextState.players.map(({ id, name, level, bonus }) => ({ id, name, level, bonus })),
    ).toEqual([
      { id: 'player-1', name: 'Ana', level: 1, bonus: 0 },
      { id: 'player-2', name: 'Paulo', level: 1, bonus: 0 },
    ])
  })

  it('startNewGame clears players and keeps the win level', () => {
    expect(startNewGame(state)).toEqual({ version: 1, winLevel: 20, players: [] })
  })
})
