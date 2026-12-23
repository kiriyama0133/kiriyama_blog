<!--
  ThemeToggle —— 明暗切换按钮（基于 Ark UI Toggle）。

  位置：和 FloatingMenu 同一行（都是距顶 1rem），贴在容器右侧，
  所以两边按钮的水平内缩（1rem）与高度完全对齐。
  首页顶部有固定筛选条（4rem 高），那里往下让一行，别和搜索框叠在一起。
-->
<script setup lang="ts">
import { computed } from 'vue'
import { Toggle } from '@ark-ui/vue/toggle'
import moonIcon from '~/assets/image/dark-mode-night-moon-svgrepo-com.svg'
import sunIcon from '~/assets/image/dark-svgrepo-com.svg'
import { useTheme } from '~/composables/useTheme'
import styles from '~~/.storybook/modules/ThemeToggle.module.scss'

const { isDark, toggle } = useTheme()
const { t } = useI18n()

// 图标 = 「点下去会切到的那个模式」：亮色时给月亮，暗色时给太阳
const iconStyle = computed(() => {
  const url = isDark.value ? sunIcon : moonIcon
  return {
    '-webkit-mask-image': `url("${url}")`,
    'mask-image': `url("${url}")`
  }
})

const label = computed(() => (isDark.value ? t('theme.toLight') : t('theme.toDark')))
</script>

<template>
  <div :class="styles['theme-toggle']">
    <div class="container" :class="styles['theme-toggle__inner']">
      <!-- 首屏时 DOM 上已经有正确的类，这里只决定图标，客户端挂载即可 -->
      <ClientOnly>
        <Toggle.Root
          :pressed="isDark"
          class="btn shadow-lg"
          :class="styles['theme-toggle__btn']"
          :title="label"
          :aria-label="label"
          @update:pressed="toggle"
        >
          <span :class="styles['theme-toggle__icon']" :style="iconStyle" aria-hidden="true" />
        </Toggle.Root>
      </ClientOnly>
    </div>
  </div>
</template>
