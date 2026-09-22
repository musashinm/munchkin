<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ level: number; winLevel: number; isOneKillAway: boolean }>()

const RING_RADIUS = 34
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const progressDashOffset = computed(
  () => RING_CIRCUMFERENCE * (1 - Math.min(props.level / props.winLevel, 1)),
)
</script>

<template>
  <div class="relative size-14 shrink-0 sm:size-19">
    <svg class="size-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
      <circle
        cx="42"
        cy="42"
        :r="RING_RADIUS"
        fill="none"
        class="stroke-10 sm:stroke-8"
        :class="isOneKillAway ? 'stroke-ring-track-win' : 'stroke-ring-track'"
      />
      <circle
        cx="42"
        cy="42"
        :r="RING_RADIUS"
        fill="none"
        stroke-linecap="round"
        :stroke-dasharray="RING_CIRCUMFERENCE"
        :stroke-dashoffset="progressDashOffset"
        class="stroke-10 sm:stroke-8"
        :class="isOneKillAway ? 'stroke-win' : 'stroke-gold'"
      />
    </svg>
    <span
      class="absolute inset-0 flex items-center justify-center text-[19px] font-bold sm:text-2xl"
      :class="isOneKillAway ? 'text-win' : 'text-ink'"
    >
      <span class="sr-only">Level</span>
      {{ level }}
    </span>
  </div>
</template>
