<script setup lang="ts">
import PlayerCard from './PlayerCard.vue'
import PlayerRow from './PlayerRow.vue'
import type { Player } from '@/game/types'

defineProps<{ players: Player[]; winLevel: number }>()
const emit = defineEmits<{ select: [playerId: string]; add: [] }>()
</script>

<template>
  <div class="flex flex-col gap-3 sm:gap-3.5">
    <p v-if="players.length === 0" class="pt-6 pb-2 text-center text-gold-muted">
      No players yet. Add everyone at the table to start tracking.
    </p>
    <ul
      v-else
      class="flex flex-col gap-3 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-4"
    >
      <li v-for="player in players" :key="player.id">
        <PlayerRow
          class="sm:hidden"
          :player="player"
          :win-level="winLevel"
          @select="emit('select', $event)"
        />
        <PlayerCard
          class="max-sm:hidden"
          :player="player"
          :win-level="winLevel"
          @select="emit('select', $event)"
        />
      </li>
      <li class="max-sm:hidden">
        <button
          type="button"
          class="flex h-[254px] w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[15px] border-2 border-dashed border-gold text-[15px] font-semibold text-gold-muted transition hover:border-mustard hover:bg-add-hover"
          @click="emit('add')"
        >
          <svg
            class="size-5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M8 2v12M2 8h12" />
          </svg>
          Add another player
        </button>
      </li>
    </ul>
    <button
      type="button"
      class="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border-2 border-dashed border-gold p-4 text-[15px] font-semibold text-gold-muted transition hover:border-mustard hover:bg-add-hover"
      :class="{ 'sm:hidden': players.length > 0 }"
      @click="emit('add')"
    >
      <svg
        class="size-4"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M8 2v12M2 8h12" />
      </svg>
      {{ players.length === 0 ? 'Add a player' : 'Add another player' }}
    </button>
  </div>
</template>
