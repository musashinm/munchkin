<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import AddPlayerDialog from './components/AddPlayerDialog.vue'
import AppHeader from './components/AppHeader.vue'
import EditPlayerDialog from './components/EditPlayerDialog.vue'
import NewGameDialog from './components/NewGameDialog.vue'
import PlayerList from './components/PlayerList.vue'
import WinDialog from './components/WinDialog.vue'
import WinLevelDialog from './components/WinLevelDialog.vue'
import { useGame } from './composables/useGame'

const {
  players,
  winLevel,
  winner,
  isWinDialogOpen,
  dismissWinner,
  canSelectWinLevel,
  setWinLevel,
  rematch,
  startNewGame,
  addPlayer,
  renamePlayer,
  setPlayerGender,
  changeLevel,
  changeBonus,
  removePlayer,
} = useGame()

type PlayerEditor = { mode: 'add' } | { mode: 'edit'; playerId: string }
const playerEditor = ref<PlayerEditor | null>(null)

// Undefined when the edited player disappears (removed here or in another tab): the dialog unmounts.
const editedPlayer = computed(() => {
  const editor = playerEditor.value
  if (editor?.mode !== 'edit') return undefined
  return players.value.find((player) => player.id === editor.playerId)
})

function openAddPlayer() {
  playerEditor.value = { mode: 'add' }
}

function openEditPlayer(playerId: string) {
  playerEditor.value = { mode: 'edit', playerId }
}

function closePlayerEditor() {
  playerEditor.value = null
}

function removeEditedPlayer(playerId: string) {
  removePlayer(playerId)
  closePlayerEditor()
}

type HeaderDialog = 'winLevel' | 'newGame'
const openHeaderDialog = ref<HeaderDialog | null>(null)

function closeHeaderDialog() {
  openHeaderDialog.value = null
}

// A win takes over the screen: close whatever else is open so dialogs don't stack.
watch(isWinDialogOpen, (isOpen) => {
  if (!isOpen) return
  closePlayerEditor()
  closeHeaderDialog()
})
</script>

<template>
  <div class="flex min-h-screen flex-col pb-24 sm:pb-0">
    <AppHeader
      :win-level="winLevel"
      @add-player="openAddPlayer"
      @open-win-level="openHeaderDialog = 'winLevel'"
      @new-game="openHeaderDialog = 'newGame'"
    />
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-12 sm:py-7">
      <PlayerList
        :players="players"
        :win-level="winLevel"
        @select="openEditPlayer"
        @add="openAddPlayer"
      />
    </main>
    <footer class="px-6 py-4 text-center text-[11px] text-disclaimer">
      <p>Unofficial fan project. Not affiliated with Steve Jackson Games or Galápagos Jogos.</p>
      <a
        href="https://github.com/musashinm/munchkin"
        target="_blank"
        rel="noopener"
        class="mt-1 inline-flex items-center gap-1 py-3.5 text-xs text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Source code on GitHub<span class="sr-only"> (opens in a new tab)</span>
        <svg
          class="size-3"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M6.5 3H3v10h10V9.5M9.5 3H13v3.5M13 3 7.5 8.5" />
        </svg>
      </a>
    </footer>

    <button
      type="button"
      aria-label="Add player"
      class="fixed right-5 bottom-6 flex size-14 cursor-pointer items-center justify-center rounded-full bg-mustard text-ink shadow-[0_4px_12px_rgba(43,26,15,0.35)] transition hover:bg-gold-deep sm:hidden"
      @click="openAddPlayer"
    >
      <svg
        class="size-5"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M8 2v12M2 8h12" />
      </svg>
    </button>

    <AddPlayerDialog
      v-if="playerEditor?.mode === 'add'"
      @add="addPlayer"
      @close="closePlayerEditor"
    />
    <EditPlayerDialog
      v-if="editedPlayer"
      :player="editedPlayer"
      :win-level="winLevel"
      @rename="renamePlayer"
      @set-gender="setPlayerGender"
      @change-level="changeLevel"
      @change-bonus="changeBonus"
      @remove="removeEditedPlayer"
      @close="closePlayerEditor"
    />
    <WinLevelDialog
      v-if="openHeaderDialog === 'winLevel'"
      :win-level="winLevel"
      :can-select-win-level="canSelectWinLevel"
      @select="setWinLevel"
      @close="closeHeaderDialog"
    />
    <NewGameDialog
      v-if="openHeaderDialog === 'newGame'"
      @confirm="startNewGame"
      @close="closeHeaderDialog"
    />
    <WinDialog
      v-if="isWinDialogOpen && winner"
      :winner="winner"
      :win-level="winLevel"
      @rematch="rematch"
      @new-game="startNewGame"
      @close="dismissWinner"
    />
  </div>
</template>
