<script setup lang="ts">
import BaseDialog from './BaseDialog.vue'
import { WIN_LEVELS, type WinLevel } from '@/game/types'

const props = defineProps<{
  winLevel: WinLevel
  canSelectWinLevel: (candidateWinLevel: WinLevel) => boolean
}>()
const emit = defineEmits<{ select: [winLevel: WinLevel]; close: [] }>()

const WIN_LEVEL_DESCRIPTIONS: Record<WinLevel, string> = {
  10: 'Standard game',
  20: 'Epic Munchkin',
}

function selectWinLevel(candidateWinLevel: WinLevel, closeDialog: () => void) {
  if (candidateWinLevel !== props.winLevel && !props.canSelectWinLevel(candidateWinLevel)) return
  emit('select', candidateWinLevel)
  closeDialog()
}
</script>

<template>
  <BaseDialog labelled-by="win-level-title" @close="emit('close')">
    <template #default="{ close }">
      <div class="flex flex-col gap-4">
        <h2 id="win-level-title" class="text-xl font-bold">Win level</h2>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="candidateWinLevel in WIN_LEVELS"
            :key="candidateWinLevel"
            type="button"
            class="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 p-4 disabled:cursor-not-allowed disabled:opacity-40"
            :class="
              candidateWinLevel === winLevel
                ? 'border-mustard bg-add-hover'
                : 'border-row-border hover:border-mustard'
            "
            :disabled="candidateWinLevel !== winLevel && !canSelectWinLevel(candidateWinLevel)"
            :aria-pressed="candidateWinLevel === winLevel"
            @click="selectWinLevel(candidateWinLevel, close)"
          >
            <span class="text-3xl font-bold">{{ candidateWinLevel }}</span>
            <span class="text-sm text-gold-muted">{{
              WIN_LEVEL_DESCRIPTIONS[candidateWinLevel]
            }}</span>
          </button>
        </div>
        <p v-if="!canSelectWinLevel(10) && winLevel !== 10" class="text-sm text-gold-muted">
          10 is unavailable while a player is above level 9.
        </p>
        <div class="flex justify-end">
          <button
            type="button"
            class="cursor-pointer rounded-lg px-4 py-2.5 font-semibold text-gold-muted hover:bg-add-hover"
            @click="close"
          >
            Cancel
          </button>
        </div>
      </div>
    </template>
  </BaseDialog>
</template>
