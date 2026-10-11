<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseDialog from './BaseDialog.vue'
import GenderToggle from './GenderToggle.vue'
import NumberStepper from './NumberStepper.vue'
import {
  MAX_BONUS,
  MAX_NAME_LENGTH,
  MIN_BONUS,
  MIN_LEVEL,
  cleanPlayerName,
  formatSignedBonus,
  totalStrength,
} from '@/game/rules'
import type { Gender, Player } from '@/game/types'

const props = defineProps<{ player: Player; winLevel: number }>()
const emit = defineEmits<{
  rename: [playerId: string, name: string]
  setGender: [playerId: string, gender: Gender]
  changeLevel: [playerId: string, delta: number]
  changeBonus: [playerId: string, delta: number]
  remove: [playerId: string]
  close: []
}>()

const isConfirmingRemoval = ref(false)

const bonusColorClass = computed(() => {
  if (props.player.bonus > 0) return 'text-bonus-pos'
  if (props.player.bonus < 0) return 'text-bonus-neg'
  return 'text-ink'
})

function commitName(event: Event) {
  const nameField = event.target as HTMLInputElement
  const name = cleanPlayerName(nameField.value)
  if (name === undefined) {
    nameField.value = props.player.name
    return
  }
  nameField.value = name
  emit('rename', props.player.id, name)
}

function removeAfterConfirmation() {
  if (!isConfirmingRemoval.value) {
    isConfirmingRemoval.value = true
    return
  }
  emit('remove', props.player.id)
}
</script>

<template>
  <BaseDialog labelled-by="edit-player-title" @close="emit('close')">
    <template #default="{ close }">
      <div class="flex flex-col gap-5">
        <div class="flex items-baseline justify-between gap-4">
          <h2 id="edit-player-title" class="text-xl font-bold">Edit player</h2>
          <span class="text-sm text-gold-muted"
            >Total <strong class="text-ink">{{ totalStrength(player) }}</strong></span
          >
        </div>
        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-semibold text-gold-muted">Name</span>
          <input
            :value="player.name"
            name="player"
            autocomplete="off"
            :maxlength="MAX_NAME_LENGTH"
            class="rounded-lg border border-row-border bg-white px-3 py-2 text-base outline-none focus:border-mustard"
            @change="commitName"
          />
        </label>
        <GenderToggle
          :model-value="player.gender"
          @update:model-value="emit('setGender', player.id, $event)"
        />
        <NumberStepper
          label="Level"
          :display-value="String(player.level)"
          :can-decrease="player.level > MIN_LEVEL"
          :can-increase="player.level < winLevel"
          @step="emit('changeLevel', player.id, $event)"
        />
        <NumberStepper
          label="Bonus"
          :display-value="formatSignedBonus(player.bonus)"
          :value-color-class="bonusColorClass"
          :can-decrease="player.bonus > MIN_BONUS"
          :can-increase="player.bonus < MAX_BONUS"
          @step="emit('changeBonus', player.id, $event)"
        />
        <div class="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            class="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-semibold text-bonus-neg hover:bg-add-hover"
            @click="removeAfterConfirmation"
          >
            {{ isConfirmingRemoval ? 'Tap again to remove' : 'Remove player' }}
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-lg bg-mustard px-5 py-2.5 font-bold text-ink hover:bg-gold-deep"
            @click="close"
          >
            Done
          </button>
        </div>
      </div>
    </template>
  </BaseDialog>
</template>
