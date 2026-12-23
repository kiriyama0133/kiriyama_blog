<template>
  <div>
    <h3>Counter: {{ count }}</h3>
    <button :class="styles.button" @click="increment">Increment</button>
    <button :class="styles.button" @click="decrement">Decrement</button>
  </div>
</template>

<script setup lang="ts">
import styles from '~~/.storybook/modules/Counter.module.scss'

const count = ref(0)

const increment = () => {
  count.value++
}

const decrement = () => {
  count.value--
}
</script>
