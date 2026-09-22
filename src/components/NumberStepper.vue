<script setup lang="ts">
defineProps<{
  label: string
  displayValue: string
  canDecrease: boolean
  canIncrease: boolean
  valueColorClass?: string
}>()
const emit = defineEmits<{ step: [delta: number] }>()
</script>

<template>
  <div class="flex items-center justify-between gap-4">
    <span class="text-sm font-semibold text-gold-muted">{{ label }}</span>
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="flex size-11 cursor-pointer items-center justify-center rounded-full bg-mustard text-ink hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-40"
        :aria-label="`Decrease ${label.toLowerCase()}`"
        :disabled="!canDecrease"
        @click="emit('step', -1)"
      >
        <svg
          class="size-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M2 8h12" />
        </svg>
      </button>
      <output
        class="w-12 text-center text-2xl font-bold tabular-nums"
        :class="valueColorClass ?? 'text-ink'"
      >
        {{ displayValue }}
      </output>
      <button
        type="button"
        class="flex size-11 cursor-pointer items-center justify-center rounded-full bg-mustard text-ink hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-40"
        :aria-label="`Increase ${label.toLowerCase()}`"
        :disabled="!canIncrease"
        @click="emit('step', 1)"
      >
        <svg
          class="size-4"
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
    </div>
  </div>
</template>
