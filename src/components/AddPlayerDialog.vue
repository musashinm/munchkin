<script setup lang="ts">
import { ref } from 'vue'

import BaseDialog from './BaseDialog.vue'
import GenderToggle from './GenderToggle.vue'
import { MAX_NAME_LENGTH, cleanPlayerName } from '@/game/rules'
import type { Gender } from '@/game/types'

const emit = defineEmits<{ add: [name: string, gender: Gender]; close: [] }>()

const nameInput = ref('')
const gender = ref<Gender>('M')
const isNameErrorShown = ref(false)

function submitNewPlayer(closeDialog: () => void) {
  const name = cleanPlayerName(nameInput.value)
  if (name === undefined) {
    isNameErrorShown.value = true
    return
  }
  emit('add', name, gender.value)
  closeDialog()
}
</script>

<template>
  <BaseDialog labelled-by="add-player-title" @close="emit('close')">
    <template #default="{ close }">
      <form class="flex flex-col gap-5" @submit.prevent="submitNewPlayer(close)">
        <h2 id="add-player-title" class="text-xl font-bold">Add player</h2>
        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-semibold text-gold-muted">Name</span>
          <input
            v-model="nameInput"
            name="player"
            autofocus
            autocomplete="off"
            :maxlength="MAX_NAME_LENGTH"
            class="rounded-lg border border-row-border bg-white px-3 py-2 text-base outline-none focus:border-mustard"
            :aria-invalid="isNameErrorShown"
            :aria-describedby="isNameErrorShown ? 'add-player-name-error' : undefined"
            @input="isNameErrorShown = false"
          />
          <span v-if="isNameErrorShown" id="add-player-name-error" class="text-sm text-bonus-neg">
            Enter a name.
          </span>
        </label>
        <GenderToggle v-model="gender" />
        <div class="flex justify-end gap-3">
          <button
            type="button"
            class="cursor-pointer rounded-lg px-4 py-2.5 font-semibold text-gold-muted hover:bg-add-hover"
            @click="close"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="cursor-pointer rounded-lg bg-mustard px-5 py-2.5 font-bold text-ink hover:bg-gold-deep"
          >
            Add
          </button>
        </div>
      </form>
    </template>
  </BaseDialog>
</template>
