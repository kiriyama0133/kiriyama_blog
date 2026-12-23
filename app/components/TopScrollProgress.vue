<!--
  TopScrollProgress —— 顶部水平滚动追踪进度条。
  挂在 app.vue 中全站复用，替代原右侧波浪路径进度组件。
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useWindowScroll, useWindowSize } from '@vueuse/core'
import styles from '~~/.storybook/modules/TopScrollProgress.module.scss'

const { y } = useWindowScroll()
const { height: viewportH } = useWindowSize()

const progress = computed(() => {
  if (typeof document === 'undefined') return 0
  const scrollHeight = document.documentElement.scrollHeight - viewportH.value
  if (scrollHeight <= 0) return 0
  return Math.min(1, Math.max(0, y.value / scrollHeight))
})

const barStyle = computed(() => ({
  transform: `scaleX(${progress.value})`
}))
</script>

<template>
  <ClientOnly>
    <div
      :class="styles.track"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(progress * 100)"
    >
      <div :class="styles.bar" :style="barStyle" />
    </div>
  </ClientOnly>
</template>
