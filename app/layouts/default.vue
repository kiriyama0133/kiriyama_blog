<template>
  <div class="layout">
    <ThemeToggle />
    <main class="layout-main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import ThemeToggle from '~/components/ThemeToggle.vue'
</script>

<style lang="scss" scoped>
:global(::-webkit-scrollbar) {
  width: 0;
  height: 0;
  display: none;
}
</style>
