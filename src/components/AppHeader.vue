<script setup lang="ts">
defineProps<{ winLevel: number }>()
const emit = defineEmits<{ addPlayer: []; openWinLevel: []; newGame: [] }>()
</script>

<template>
  <header class="bg-ink px-5 pt-5 pb-3.5 sm:px-12 sm:py-6">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
      <div class="flex items-baseline gap-4">
        <h1
          class="font-display text-2xl font-bold text-gold [text-shadow:0_2px_0_rgba(0,0,0,0.35)] sm:text-[28px] lg:text-[34px]"
        >
          Munchkin
        </h1>
        <span class="hidden text-sm text-chip-label lg:inline">Player tracker</span>
      </div>
      <div class="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          class="cursor-pointer sm:whitespace-nowrap text-xs text-chip-label underline-offset-4 hover:text-parchment hover:underline sm:text-sm"
          @click="emit('newGame')"
        >
          New game
        </button>
        <button
          type="button"
          aria-label="Change win level"
          class="flex cursor-pointer sm:whitespace-nowrap items-center gap-1.5 rounded-full bg-chip px-3 py-1.5 hover:ring-1 hover:ring-chip-label sm:gap-2 sm:px-4 sm:py-2"
          @click="emit('openWinLevel')"
        >
          <span class="text-[11px] text-chip-label sm:text-[13px]">
            <span class="md:hidden">Win</span><span class="hidden md:inline">Win level</span>
          </span>
          <span class="text-[13px] font-bold text-parchment sm:text-[15px]">{{ winLevel }}</span>
        </button>
        <button
          type="button"
          class="hidden cursor-pointer sm:whitespace-nowrap items-center gap-2 rounded-lg bg-mustard px-5.5 py-2.75 text-[15px] font-bold text-ink transition hover:bg-gold-deep sm:flex"
          @click="emit('addPlayer')"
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
          Add player
        </button>
      </div>
    </div>
  </header>
</template>
