<!--
  ThemeToggle —— 明暗切换按钮（基于 Ark UI Toggle）。

  位置：默认自带固定定位（距顶 var(--floating-top)），贴在容器右侧；
  文章页 / 首页由各自 layout 传 `:floating="false"`，放进自己的固定容器统一控制位置与显隐。
  首页顶部有固定筛选条（4rem 高），--floating-top 会把它往下让，别和搜索框叠在一起。
-->
<script setup lang="ts">
import { computed } from 'vue'
import { Toggle } from '@ark-ui/vue/toggle'
import moonIcon from '~/assets/image/dark-mode-night-moon-svgrepo-com.svg'
import sunIcon from '~/assets/image/dark-svgrepo-com.svg'
import { useTheme } from '~/composables/useTheme'
import styles from '~~/.storybook/modules/ThemeToggle.module.scss'

withDefaults(defineProps<{ floating?: boolean }>(), { floating: true })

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
  <div :class="floating ? styles['theme-toggle'] : styles['theme-toggle--inline']">
    <div :class="floating ? ['container', styles['theme-toggle__inner']] : undefined">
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
