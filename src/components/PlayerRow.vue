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
    class="flex w-full cursor-pointer items-center gap-3.5 rounded-[14px] bg-card px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard sm:gap-6 sm:px-6.5 sm:py-3.5 sm:hover:-translate-y-px"
    :class="
      isOneKillAway
        ? 'border-2 border-win'
        : 'border border-row-border hover:border-mustard active:border-mustard'
    "
    @click="emit('select', player.id)"
  >
    <LevelRing :level="player.level" :win-level="winLevel" :is-one-kill-away="isOneKillAway" />

    <div class="flex min-w-0 grow flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
      <div class="flex min-w-0 items-center gap-2 sm:min-w-[190px] sm:gap-2.5">
        <span class="truncate text-base font-bold text-ink sm:text-lg">{{ player.name }}</span>
        <span
          class="shrink-0 rounded-full bg-gold-muted px-[7px] py-px text-[10px] font-bold text-card sm:px-[9px] sm:py-0.5 sm:text-xs"
        >
          {{ player.gender }}
        </span>
      </div>

      <div class="text-xs text-gold-muted sm:hidden">
        Bonus
        <span class="font-semibold" :class="bonusColorClass">{{
          formatSignedBonus(player.bonus)
        }}</span>
        &middot; Total {{ totalStrength(player) }}
      </div>

      <div class="hidden min-w-[110px] sm:block">
        <div class="text-[11px] tracking-[0.5px] text-gold-muted uppercase">Bonus</div>
        <div class="text-lg font-bold" :class="bonusColorClass">
          {{ formatSignedBonus(player.bonus) }}
        </div>
      </div>
      <div class="hidden min-w-[110px] sm:block">
        <div class="text-[11px] tracking-[0.5px] text-gold-muted uppercase">Total</div>
        <div class="text-lg font-bold text-ink">{{ totalStrength(player) }}</div>
      </div>

      <span
        v-if="isOneKillAway"
        class="self-start rounded-full bg-win px-2 py-0.5 text-[9px] font-bold tracking-[0.4px] text-card uppercase sm:self-center sm:px-3 sm:py-1 sm:text-[11px]"
      >
        1 kill from winning
      </span>
    </div>

    <svg
      class="ml-auto size-4.5 shrink-0 text-chip-label sm:size-5"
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
