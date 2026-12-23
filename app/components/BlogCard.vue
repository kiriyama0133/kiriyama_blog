<script setup lang="ts">
import styles from '~~/.storybook/modules/BlogCard.module.scss'

// date 为 `YYYY-MM-DD`；空串（笔记没写 frontmatter date）时整行不渲染
defineProps<{ path: string; date?: string }>()
</script>

<template>
  <NuxtLink :to="path">
    <div class="card group transition-all">
      <h2
        class="group-hover:text-light-button-hover dark:group-hover:text-dark-button-hover transition-all"
      >
        <slot name="title">{{ $t('card.defaultTitle') }}</slot>
      </h2>
      <time v-if="date" :class="styles['card-date']" :datetime="date">{{ date }}</time>
      <p>
        <slot name="summary">{{ $t('card.defaultSummary') }}</slot>
      </p>
    </div>
  </NuxtLink>
</template>
