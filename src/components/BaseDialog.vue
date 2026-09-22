<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'

defineProps<{ labelledBy: string }>()
const emit = defineEmits<{ close: [] }>()

const dialogElement = useTemplateRef<HTMLDialogElement>('dialogElement')

onMounted(() => dialogElement.value?.showModal())

function closeDialog() {
  dialogElement.value?.close()
}

function closeOnBackdropClick(event: MouseEvent) {
  if (event.target === dialogElement.value) closeDialog()
}
</script>

<template>
  <dialog
    ref="dialogElement"
    :aria-labelledby="labelledBy"
    class="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-card p-0 text-ink shadow-xl backdrop:bg-ink/60"
    @click="closeOnBackdropClick"
    @close="emit('close')"
  >
    <div class="p-6">
      <slot :close="closeDialog" />
    </div>
  </dialog>
</template>
