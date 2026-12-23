<template>
  <div :class="styles['search-container']">
    <div
      class="search flex h-10 items-center gap-2 rounded-2xl bg-light-search p-2 shadow-sm transition-all duration-300 focus-within:shadow-xl dark:bg-dark-search"
    >
      <span
        class="shrink-0"
        :class="[styles['search-icon'], { [styles['is-wrong']]: noResults }]"
        :style="iconStyle"
        role="img"
        :aria-label="noResults ? $t('search.noResults') : $t('search.label')"
      />
      <input
        v-model="store.keyword"
        :class="styles.search_input"
        type="search"
        :placeholder="$t('search.placeholder')"
        :aria-label="$t('search.label')"
      />
      <!-- 防抖等待中：输入已经变了，结果还没跟上 -->
      <span
        v-if="store.searching"
        class="shrink-0 text-light-font-h dark:text-dark-font-h"
        :class="styles.dots"
        aria-hidden="true"
        >···</span
      >
      <button
        v-if="store.keyword"
        type="button"
        class="shrink-0 text-light-font-h hover:bg-light-button-hover dark:text-dark-font-h dark:hover:bg-dark-button-hover"
        :class="styles.clear"
        :aria-label="$t('search.clear')"
        @click="store.clearKeyword()"
      >
        ×
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import searchRight from '~/assets/image/glass-loupe-magnifying-2-svgrepo-com.svg'
import searchWrong from '~/assets/image/glass-loupe-magnifying-svgrepo-com.svg'
import { computed } from 'vue'
import { useContentStore } from '~/stores/content'
import styles from '~~/.storybook/modules/Search.module.scss'

const store = useContentStore()

// 有关键词、防抖已结束、且一条都没匹配上 → 搜索落空
const noResults = computed(
  () => store.debouncedKeyword.trim().length > 0 && !store.searching && store.filteredCount === 0
)

const iconStyle = computed(() => {
  const url = noResults.value ? searchWrong : searchRight
  return {
    '-webkit-mask-image': `url("${url}")`,
    'mask-image': `url("${url}")`
  }
})
</script>
