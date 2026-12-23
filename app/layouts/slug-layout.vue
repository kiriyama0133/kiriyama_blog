<script setup lang="ts">
import { onUnmounted } from 'vue'
import ShareButton from '~/components/ShareButton.vue'
import ThemeToggle from '~/components/ThemeToggle.vue'
import { useReaderStore } from '~/stores/reader'
import styles from '~~/.storybook/modules/ArticleActions.module.scss'

const reader = useReaderStore()

onUnmounted(() => reader.clear())
</script>

<template>
  <div class="layout">
    <div :class="styles.actions">
      <div class="container" :class="styles['actions__inner']">
        <ShareButton />
        <ThemeToggle :floating="false" />
      </div>
    </div>
    <main class="layout-main">
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped>
:global(::-webkit-scrollbar) {
  width: 0;
  height: 0;
  display: none;
}
</style>
