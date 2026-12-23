<script setup lang="ts">
import { computed, watch } from 'vue'
import { ScrollHeaderProvider, useScrollHeader } from './scroll-hide-header.context'
import styles from '~~/.storybook/modules/ScrollHideHeader.module.scss'

const props = withDefaults(
  defineProps<{
    /** 向下累计滚动超过多少像素才收起 */
    threshold?: number
    /** 向上累计滚动超过多少像素才展开 */
    revealThreshold?: number
    /** 距页面顶部多少像素内始终展开 */
    topOffset?: number
    disabled?: boolean
  }>(),
  {
    threshold: 14,
    revealThreshold: 8,
    topOffset: 4,
    disabled: false
  }
)

const { api } = useScrollHeader(
  computed(() => ({
    threshold: props.threshold,
    revealThreshold: props.revealThreshold,
    topOffset: props.topOffset,
    disabled: props.disabled
  }))
)

ScrollHeaderProvider(api)

// 中途禁用时如果正好处于收起状态，立刻放下来
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) api.value.show()
  }
)
</script>

<template>
  <header v-bind="api.getRootProps()" :class="styles.header">
    <slot />
  </header>
</template>
