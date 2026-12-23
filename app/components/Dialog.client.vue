<template>
  <Dialog.Root
    :open="isOpen"
    lazy-mount
    unmount-on-exit
    @open-change="(details) => (isOpen = details.open)"
  >
    <Teleport to="body">
      <Dialog.Backdrop :class="styles.backdrop" />
      <Dialog.Positioner :class="styles.positioner">
        <Dialog.Content :class="[styles.content, panelClass]">
          <slot :close="closeDialog" />
        </Dialog.Content>
      </Dialog.Positioner>
    </Teleport>
  </Dialog.Root>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Dialog } from '@ark-ui/vue/dialog'
import styles from '~~/.storybook/modules/Dialog.module.scss'

const props = defineProps<{
  modelValue: boolean
  /** 子组件可覆盖或追加弹窗面板样式（如 Playground 的宽屏双栏尺寸） */
  panelClass?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const closeDialog = () => {
  isOpen.value = false
}
</script>
