<template>
  <div class="layout">
    <div :class="styles['theme-corner']">
      <ThemeToggle :floating="false" />
    </div>
    <main class="layout-main">
      <slot />
    </main>
    <RightTabWithNav />
  </div>
</template>

<script setup lang="ts">
import ThemeToggle from '~/components/ThemeToggle.vue'
import styles from '~~/.storybook/modules/IndexLayout.module.scss'
</script>

<style lang="scss" scoped>
:global(::-webkit-scrollbar) {
  width: 0;
  height: 0;
  display: none;
}
</style>
