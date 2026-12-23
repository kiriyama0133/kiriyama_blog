<!--
  SpinCircle —— 一个简单的转圈加载指示器。

  颜色走 main.css 的语义变量（跟着 .dark 自己翻），不要在组件里写死色值：
    · 轨道   --ui-spin-track  ≈ light-secondary / dark-secondary
    · 旋转头 --ui-spin-head   ≈ 暖橄榄，和整体色系同源
-->
<template>
  <span :class="styles.spin" role="status" :aria-label="label">
    <span :class="styles['sr-only']">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import styles from '~~/.storybook/modules/SpinCircle.module.scss'

const props = defineProps<{ label?: string }>()

const { t } = useI18n()

// 没显式传 label 就跟随站点语言（默认「加载中 / Loading」）
const label = computed(() => props.label ?? t('common.loading'))
</script>
