<script setup lang="ts">
import { computed } from 'vue'

import LevelRing from './LevelRing.vue'
import { formatSignedBonus, isOneKillFromWinning, totalStrength } from '@/game/rules'
import type { Player } from '@/game/types'

const props = defineProps<{ player: Player; winLevel: number }>()
const emit = defineEmits<{ select: [playerId: string] }>()

const isOneKillAway = computed(() => isOneKillFromWinning(props.player, props.winLevel))
</script>

<template>
  <button
    type="button"
    class="group relative flex h-[254px] w-full cursor-pointer flex-col items-center rounded-[15px] border-2 bg-ink px-4 pb-6 text-center shadow-[1px_5px_40px_0_rgba(43,26,15,0.4)] transition hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard"
    :class="isOneKillAway ? 'border-win' : 'border-transparent hover:border-mustard'"
    @click="emit('select', player.id)"
  >
    <span
      class="absolute top-0 left-1/2 h-2 w-3/5 -translate-x-1/2 rounded-b-[15px]"
      :class="isOneKillAway ? 'bg-win' : 'bg-gold'"
      aria-hidden="true"
    />

    <span class="mt-7 flex size-22 shrink-0 items-center justify-center rounded-[15px] bg-card">
      <LevelRing :level="player.level" :win-level="winLevel" :is-one-kill-away="isOneKillAway" />
    </span>

    <span class="mt-3 flex w-full min-w-0 items-center justify-center gap-2">
      <span class="truncate text-base font-semibold text-card">{{ player.name }}</span>
      <span
        class="shrink-0 rounded-full bg-gold-muted px-[7px] py-px text-[10px] font-bold text-card"
      >
        {{ player.gender }}
      </span>
    </span>

    <span class="mt-1 text-xs text-chip-label">
      Bonus {{ formatSignedBonus(player.bonus) }} &middot; Total {{ totalStrength(player) }}
    </span>

    <span
      class="mt-auto rounded-lg py-2 text-xs font-bold transition"
      :class="
        isOneKillAway
          ? 'bg-win px-3 text-card'
          : 'bg-mustard px-[25px] text-ink group-hover:bg-gold-deep'
      "
    >
      {{ isOneKillAway ? '1 kill from winning' : 'Edit' }}
    </span>
  </button>
</template>
