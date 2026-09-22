<script setup lang="ts">
import BaseDialog from './BaseDialog.vue'

const emit = defineEmits<{ confirm: []; close: [] }>()

function confirmNewGame(closeDialog: () => void) {
  emit('confirm')
  closeDialog()
}
</script>

<template>
  <BaseDialog labelled-by="new-game-title" @close="emit('close')">
    <template #default="{ close }">
      <div class="flex flex-col gap-4">
        <h2 id="new-game-title" class="text-xl font-bold">Start a new game?</h2>
        <p class="text-gold-muted">This removes every player. The win level stays as it is.</p>
        <div class="flex justify-end gap-3">
          <button
            type="button"
            class="cursor-pointer rounded-lg px-4 py-2.5 font-semibold text-gold-muted hover:bg-add-hover"
            @click="close"
          >
            Cancel
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-lg bg-mustard px-5 py-2.5 font-bold text-ink hover:bg-gold-deep"
            @click="confirmNewGame(close)"
          >
            New game
          </button>
        </div>
      </div>
    </template>
  </BaseDialog>
</template>
