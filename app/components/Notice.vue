<script setup lang="ts">
import { Toast, Toaster } from '@ark-ui/vue/toast'
import { useNotice } from '~/composables/useNotice'
import styles from '~~/.storybook/modules/Notice.module.scss'

/**
 * 轻提示的 UI 部分，挂在 app.vue 里全站一份。
 * 状态与 Ark UI Toaster 实例在 `composables/useNotice.ts`，这里只负责显示。
 */
const { toaster } = useNotice()
</script>

<template>
  <ClientOnly>
    <Toaster v-slot="toast" :toaster="toaster" :class="styles.group">
      <Toast.Root :class="styles.toast">
        <Toast.Description :class="styles.description">
          {{ toast.description }}
        </Toast.Description>
      </Toast.Root>
    </Toaster>
  </ClientOnly>
</template>
