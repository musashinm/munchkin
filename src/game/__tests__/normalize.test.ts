import { describe, expect, it } from 'vitest'

import { normalizeState, parseStoredState } from '../normalize'
import { MAX_NAME_LENGTH, createDefaultState } from '../rules'

function storedState(players: unknown, winLevel: unknown = 10): unknown {
  return { version: 1, winLevel, players }
}

function validPlayer(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { id: 'player-1', name: 'Ana', gender: 'F', level: 3, bonus: 1, ...overrides }
}

describe('normalizeState: top level', () => {
  it.each([null, undefined, 'text', 42, [], true])('falls back to the default for %s', (input) => {
    expect(normalizeState(input)).toEqual(createDefaultState())
  })

  it('falls back to the default for a different version', () => {
    expect(normalizeState({ version: 2, winLevel: 20, players: [validPlayer()] })).toEqual(
      createDefaultState(),
    )
  })

  it('keeps a valid state unchanged', () => {
    const state = { version: 1, winLevel: 20, players: [validPlayer()] }
    expect(normalizeState(state)).toEqual(state)
  })

  it('replaces an unknown win level with 10', () => {
    expect(normalizeState(storedState([], 15)).winLevel).toBe(10)
    expect(normalizeState(storedState([], '20')).winLevel).toBe(10)
  })

  it('treats a non-array players value as no players', () => {
    expect(normalizeState(storedState({ 0: validPlayer() })).players).toEqual([])
  })
})

describe('normalizeState: players', () => {
  it('drops entries that are not objects or have no usable name', () => {
    const players = normalizeState(
      storedState([
        null,
        'Ana',
        validPlayer({ name: 42 }),
        validPlayer({ name: '   ' }),
        validPlayer({ id: 'kept' }),
      ]),
    ).players
    expect(players.map((player) => player.id)).toEqual(['kept'])
  })

  it('trims names and cuts them to the maximum length', () => {
    const players = normalizeState(
      storedState([
        validPlayer({ id: 'a', name: '  Kleber  ' }),
        validPlayer({ id: 'b', name: 'x'.repeat(100) }),
      ]),
    ).players
    expect(players[0]?.name).toBe('Kleber')
    expect(players[1]?.name).toHaveLength(MAX_NAME_LENGTH)
  })

  it('maps any gender other than F to M', () => {
    const players = normalizeState(
      storedState([
        validPlayer({ id: 'a', gender: 'F' }),
        validPlayer({ id: 'b', gender: 'X' }),
        validPlayer({ id: 'c', gender: undefined }),
      ]),
    ).players
    expect(players.map((player) => player.gender)).toEqual(['F', 'M', 'M'])
  })

  it('replaces non-numeric level and bonus with 1 and 0', () => {
    const [player] = normalizeState(storedState([validPlayer({ level: '7', bonus: null })])).players
    expect(player).toMatchObject({ level: 1, bonus: 0 })
  })

  it('replaces NaN and infinite level and bonus with 1 and 0', () => {
    const players = normalizeState(
      storedState([
        validPlayer({ id: 'a', level: Number.NaN, bonus: Number.POSITIVE_INFINITY }),
        validPlayer({ id: 'b', level: Number.NEGATIVE_INFINITY, bonus: Number.NaN }),
      ]),
    ).players
    expect(players.map(({ level, bonus }) => ({ level, bonus }))).toEqual([
      { level: 1, bonus: 0 },
      { level: 1, bonus: 0 },
    ])
  })

  it('truncates and clamps level to 1…winLevel', () => {
    const players = normalizeState(
      storedState([
        validPlayer({ id: 'a', level: 0 }),
        validPlayer({ id: 'b', level: 3.7 }),
        validPlayer({ id: 'c', level: 99 }),
      ]),
    ).players
    expect(players.map((player) => player.level)).toEqual([1, 3, 10])
  })

  it('clamps level to 20 when the win level is 20', () => {
    const [player] = normalizeState(storedState([validPlayer({ level: 99 })], 20)).players
    expect(player?.level).toBe(20)
  })

  it('clamps bonus to -99…99', () => {
    const players = normalizeState(
      storedState([validPlayer({ id: 'a', bonus: 500 }), validPlayer({ id: 'b', bonus: -500 })]),
    ).players
    expect(players.map((player) => player.bonus)).toEqual([99, -99])
  })

  it('gives missing and duplicate ids a fresh id', () => {
    const players = normalizeState(
      storedState([
        validPlayer({ id: 'same' }),
        validPlayer({ id: 'same' }),
        validPlayer({ id: undefined }),
      ]),
    ).players
    const ids = players.map((player) => player.id)
    expect(ids[0]).toBe('same')
    expect(new Set(ids).size).toBe(3)
    expect(ids.every((id) => typeof id === 'string' && id !== '')).toBe(true)
  })

  it('drops unknown extra fields', () => {
    const [player] = normalizeState(storedState([validPlayer({ extra: 'x' })])).players
    expect(player).not.toHaveProperty('extra')
  })
})

describe('parseStoredState', () => {
  it('falls back to the default for invalid JSON', () => {
    expect(parseStoredState('{not json')).toEqual(createDefaultState())
  })

  it('parses and normalizes valid JSON', () => {
    const raw = JSON.stringify(storedState([validPlayer({ level: 50 })]))
    expect(parseStoredState(raw).players[0]?.level).toBe(10)
  })
})
