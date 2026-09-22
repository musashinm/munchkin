<script setup lang="ts">
defineProps<{ winLevel: number }>()
</script>

<template>
  <header class="bg-ink px-5 pt-5 pb-3.5 sm:px-12 sm:py-6">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
      <div class="flex items-baseline gap-4">
        <h1
          class="font-display text-2xl font-bold text-gold [text-shadow:0_2px_0_rgba(0,0,0,0.35)] sm:text-[34px]"
        >
          Munchkin
        </h1>
        <span class="hidden text-sm text-chip-label sm:inline">Player tracker</span>
      </div>
      <div class="flex items-center gap-4">
        <span
          class="flex items-center gap-1.5 rounded-full bg-chip px-3 py-1.5 sm:gap-2 sm:px-4 sm:py-2"
        >
          <span class="text-[11px] text-chip-label sm:text-[13px]">
            <span class="sm:hidden">Win</span><span class="hidden sm:inline">Win level</span>
          </span>
          <span class="text-[13px] font-bold text-parchment sm:text-[15px]">{{ winLevel }}</span>
        </span>
      </div>
    </div>
  </header>
</template>
