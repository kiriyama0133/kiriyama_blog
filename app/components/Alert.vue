<template>
  <div :class="styles.alert" :style="{ 'border-color': color }">
    <slot />
  </div>
</template>

<script setup lang="ts">
import styles from '~~/.storybook/modules/Alert.module.scss'

const { color } = defineProps({
  color: {
    type: String,
    default: 'orange'
  }
})
</script>
