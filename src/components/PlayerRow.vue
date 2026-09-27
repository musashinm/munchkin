<script setup lang="ts">
import { computed } from 'vue'

import LevelRing from './LevelRing.vue'
import { formatSignedBonus, isOneKillFromWinning, totalStrength } from '@/game/rules'
import type { Player } from '@/game/types'

const props = defineProps<{ player: Player; winLevel: number }>()
const emit = defineEmits<{ select: [playerId: string] }>()

const isOneKillAway = computed(() => isOneKillFromWinning(props.player, props.winLevel))
const bonusColorClass = computed(() => {
  if (props.player.bonus > 0) return 'text-bonus-pos'
  if (props.player.bonus < 0) return 'text-bonus-neg'
  return 'text-ink'
})
</script>

<template>
  <button
    type="button"
    class="flex w-full cursor-pointer items-center gap-3.5 rounded-[14px] bg-card px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard"
    :class="
      isOneKillAway
        ? 'border-2 border-win'
        : 'border border-row-border hover:border-mustard active:border-mustard'
    "
    @click="emit('select', player.id)"
  >
    <LevelRing :level="player.level" :win-level="winLevel" :is-one-kill-away="isOneKillAway" />

    <div class="flex min-w-0 grow flex-col gap-1">
      <div class="flex min-w-0 items-center gap-2">
        <span class="truncate text-base font-bold text-ink">{{ player.name }}</span>
        <span
          class="shrink-0 rounded-full bg-gold-muted px-[7px] py-px text-[10px] font-bold text-card"
        >
          {{ player.gender }}
        </span>
      </div>

      <div class="text-xs text-gold-muted">
        Bonus
        <span class="font-semibold" :class="bonusColorClass">{{
          formatSignedBonus(player.bonus)
        }}</span>
        &middot; Total {{ totalStrength(player) }}
      </div>

      <span
        v-if="isOneKillAway"
        class="self-start rounded-full bg-win px-2 py-0.5 text-[9px] font-bold tracking-[0.4px] text-card uppercase"
      >
        1 kill from winning
      </span>
    </div>

    <svg
      class="ml-auto size-4.5 shrink-0 text-chip-label"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  </button>
</template>
