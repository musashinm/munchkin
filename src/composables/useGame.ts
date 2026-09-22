import { computed, ref, watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'

import { parseStoredState } from '@/game/normalize'
import * as rules from '@/game/rules'
import { STORAGE_KEY, type Gender, type WinLevel } from '@/game/types'

// One shared, module-level store: every component that calls useGame() sees the same state.
// The custom serializer's read runs on first load and on cross-tab `storage` events, so hand
// edits, bad JSON and other tabs' writes all go through the same normalizer.
const gameState = useLocalStorage(STORAGE_KEY, rules.createDefaultState(), {
  serializer: {
    read: parseStoredState,
    write: (state) => JSON.stringify(state),
  },
})

const players = computed(() => gameState.value.players)
const winLevel = computed(() => gameState.value.winLevel)
const winner = computed(() => rules.findWinner(gameState.value))

// The win dialog is derived from state, so a reload, a hand edit or another tab's update that
// produces a winner opens it. Dismissing it (Esc, backdrop) is remembered in memory for that
// winner only, and forgotten as soon as the winner changes or disappears.
const dismissedWinnerId = ref<string>()

watch(
  () => winner.value?.id,
  (winnerId) => {
    if (winnerId !== dismissedWinnerId.value) dismissedWinnerId.value = undefined
  },
  // Sync, so a winner that disappears and comes back within one tick still clears the dismissal.
  { flush: 'sync' },
)

const isWinDialogOpen = computed(
  () => winner.value !== undefined && winner.value.id !== dismissedWinnerId.value,
)

export function useGame() {
  return {
    players,
    winLevel,
    winner,
    isWinDialogOpen,
    canSelectWinLevel: (candidateWinLevel: WinLevel) =>
      rules.canSelectWinLevel(gameState.value, candidateWinLevel),
    addPlayer(name: string, gender: Gender) {
      gameState.value = rules.addPlayer(gameState.value, name, gender)
    },
    renamePlayer(playerId: string, name: string) {
      gameState.value = rules.renamePlayer(gameState.value, playerId, name)
    },
    setPlayerGender(playerId: string, gender: Gender) {
      gameState.value = rules.setPlayerGender(gameState.value, playerId, gender)
    },
    changeLevel(playerId: string, delta: number) {
      gameState.value = rules.changeLevel(gameState.value, playerId, delta)
    },
    changeBonus(playerId: string, delta: number) {
      gameState.value = rules.changeBonus(gameState.value, playerId, delta)
    },
    removePlayer(playerId: string) {
      gameState.value = rules.removePlayer(gameState.value, playerId)
    },
    setWinLevel(nextWinLevel: WinLevel) {
      gameState.value = rules.setWinLevel(gameState.value, nextWinLevel)
    },
    rematch() {
      gameState.value = rules.rematch(gameState.value)
    },
    startNewGame() {
      gameState.value = rules.startNewGame(gameState.value)
    },
    dismissWinner() {
      dismissedWinnerId.value = winner.value?.id
    },
  }
}
