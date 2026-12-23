<!--
  RightRail —— 右侧固定导轨：承载扇形导航。

  index-layout（文档列表：RightTabWithNav）与 slug-layout（文档锚点：TocFanNav）
  都用它，这样"固定定位 + ClientOnly 包裹"只写一次。
-->
<script setup lang="ts">
import { computed } from 'vue'
import styles from '~~/.storybook/modules/RightRail.module.scss'

const props = withDefaults(
  defineProps<{
    /** 扇形那一列的宽度 */
    fanWidth?: string
    /** 扇形与边缘/相邻元素之间的间距 */
    gap?: string
  }>(),
  {
    fanWidth: '13.5rem',
    gap: '0.75rem'
  }
)

// 自定义属性走 style，让 CSS 变量能覆盖默认值
const railStyle = computed(
  () =>
    ({
      '--rail-fan-width': props.fanWidth,
      '--rail-gap': props.gap
    }) as unknown as Record<string, string>
)
</script>

<template>
  <ClientOnly>
    <div :class="styles['right-rail']" :style="railStyle">
      <div :class="styles['right-rail__fan']">
        <slot />
      </div>
    </div>
  </ClientOnly>
</template>
