<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
import PlayerList from './components/PlayerList.vue'
import { useGame } from './composables/useGame'

const { players, winLevel } = useGame()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader :win-level="winLevel" />
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-12 sm:py-7">
      <PlayerList :players="players" :win-level="winLevel" />
    </main>
    <footer class="px-6 py-4 text-center text-[11px] text-disclaimer">
      Unofficial fan project. Not affiliated with Steve Jackson Games or Galápagos Jogos.
    </footer>
  </div>
</template>
