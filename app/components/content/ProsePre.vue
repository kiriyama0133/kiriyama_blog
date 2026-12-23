<!--
  ProsePre 覆写（@nuxtjs/mdc 的默认实现就是 <pre :class><slot /></pre>，
  高亮在 AST 阶段已经完成，slot 里就是高亮后的节点）：
  - ```mermaid 代码块 → MermaidBlock，客户端渲染成 SVG
  - 可运行语言（html/ts/js/csharp/c/cpp）→ 右上角提供打开 Playground Dialog 的 SVG 图标按钮
  - 其余语言 → 和默认实现完全一致
-->
<script setup lang="ts">
import { computed } from 'vue'
import { isRunnableLanguage, usePlayground } from '~/composables/usePlayground'
import playIcon from '~/assets/image/play-svgrepo-com.svg'
import styles from '~~/.storybook/modules/ProsePre.module.scss'

const props = defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
  meta?: string
  class?: string
}>()

const { t } = useI18n()
const { openPlayground } = usePlayground()

const canRun = computed(() => isRunnableLanguage(props.language) && Boolean(props.code?.trim()))

const playIconStyle = {
  '-webkit-mask-image': `url("${playIcon}")`,
  'mask-image': `url("${playIcon}")`
}

function handleOpenPlayground() {
  if (!props.code) return
  openPlayground({
    code: props.code,
    language: props.language,
    filename: props.filename
  })
}
</script>

<template>
  <MermaidBlock v-if="language === 'mermaid'" :code="code ?? ''" />
  <div v-else-if="canRun" :class="styles['prose-pre-wrap']">
    <button
      type="button"
      :class="styles['prose-pre-run-btn']"
      :title="t('playground.openInPlayground')"
      :aria-label="t('playground.openInPlayground')"
      @click="handleOpenPlayground"
    >
      <span :class="styles['prose-pre-run-btn__icon']" :style="playIconStyle" aria-hidden="true" />
      <span :class="styles['prose-pre-run-btn__label']">{{ t('playground.run') }}</span>
    </button>
    <pre :class="$props.class"><slot /></pre>
  </div>
  <pre v-else :class="$props.class"><slot /></pre>
</template>
