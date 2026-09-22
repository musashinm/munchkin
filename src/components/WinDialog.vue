<script setup lang="ts">
import BaseDialog from './BaseDialog.vue'
import type { Player } from '@/game/types'

defineProps<{ winner: Player; winLevel: number }>()
const emit = defineEmits<{ rematch: []; newGame: []; close: [] }>()
</script>

<template>
  <BaseDialog labelled-by="win-title" @close="emit('close')">
    <div class="flex flex-col items-center gap-2 text-center">
      <p class="text-sm font-semibold tracking-[0.5px] text-gold-muted uppercase">
        Level {{ winLevel }} reached
      </p>
      <h2 id="win-title" class="text-3xl font-bold break-words text-win">
        {{ winner.name }} wins!
      </h2>
      <p class="text-gold-muted">Keep the table for a rematch, or start over with new players.</p>
      <div class="mt-4 grid w-full grid-cols-2 gap-3">
        <button
          type="button"
          class="cursor-pointer rounded-lg border-2 border-row-border px-4 py-2.5 font-semibold hover:border-mustard"
          @click="emit('newGame')"
        >
          New game
        </button>
        <button
          type="button"
          class="cursor-pointer rounded-lg bg-mustard px-4 py-2.5 font-bold text-ink hover:bg-gold-deep"
          @click="emit('rematch')"
        >
          Rematch
        </button>
      </div>
    </div>
  </BaseDialog>
</template>
