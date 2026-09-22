<script setup lang="ts">
import PlayerRow from './PlayerRow.vue'
import type { Player } from '@/game/types'

defineProps<{ players: Player[]; winLevel: number }>()
const emit = defineEmits<{ select: [playerId: string] }>()
</script>

<template>
  <p v-if="players.length === 0" class="py-10 text-center text-gold-muted">No players yet.</p>
  <ul v-else class="flex flex-col gap-3 sm:gap-3.5">
    <li v-for="player in players" :key="player.id">
      <PlayerRow :player="player" :win-level="winLevel" @select="emit('select', $event)" />
    </li>
  </ul>
</template>
