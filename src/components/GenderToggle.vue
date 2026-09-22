<script setup lang="ts">
import { useId } from 'vue'

import type { Gender } from '@/game/types'

const gender = defineModel<Gender>({ required: true })

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
]
const radioGroupName = useId()
</script>

<template>
  <fieldset>
    <legend class="mb-1.5 text-sm font-semibold text-gold-muted">Gender</legend>
    <div class="grid grid-cols-2 gap-1 rounded-lg bg-parchment p-1">
      <label
        v-for="option in GENDER_OPTIONS"
        :key="option.value"
        class="cursor-pointer rounded-md px-3 py-2 text-center font-semibold text-gold-muted has-checked:bg-card has-checked:text-ink has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-mustard"
      >
        <input
          v-model="gender"
          type="radio"
          class="sr-only"
          :name="radioGroupName"
          :value="option.value"
        />
        {{ option.label }}
      </label>
    </div>
  </fieldset>
</template>
