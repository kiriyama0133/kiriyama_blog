<script setup lang="ts">
import { computed } from 'vue'
import type { ArticleContainerItem } from './article-container.types'
import { ArticleContainerProvider, useArticleContainer } from './article-container.context'
import ArticleCard from './ArticleCard.vue'
import styles from '~~/.storybook/modules/ArticleContainer.module.scss'

const props = withDefaults(
  defineProps<{
    id?: string
    items: ArticleContainerItem[]
    /** 全库总数；不传时按 items.length 显示 */
    totalCount?: number
    /** 搜索 / 类型等外部筛选是否生效：影响计数文案与「清除筛选」按钮 */
    externallyFiltered?: boolean
  }>(),
  {
    externallyFiltered: false
  }
)

const emit = defineEmits<{ clearFilters: [] }>()

const { t } = useI18n()

const { api } = useArticleContainer(computed(() => ({ id: props.id })))

ArticleContainerProvider(api)

const countText = computed(() => {
  if (props.externallyFiltered) {
    return t('home.filtered', {
      shown: props.items.length,
      total: props.totalCount ?? props.items.length
    })
  }
  return t('home.totalDocs', { total: props.totalCount ?? props.items.length })
})
</script>

<template>
  <section v-bind="api.getRootProps()" :class="styles.root">
    <header :class="styles.head">
      <span :class="styles.count">{{ countText }}</span>
      <button
        v-if="externallyFiltered"
        type="button"
        :class="styles.clearButton"
        @click="emit('clearFilters')"
      >
        {{ t('home.clearFilters') }}
      </button>
    </header>

    <div v-bind="api.getListProps()" :class="styles.list">
      <ArticleCard v-for="item in items" :key="item.path" :item="item" />
    </div>

    <p v-if="!items.length" :class="styles.empty">{{ t('home.empty') }}</p>
  </section>
</template>
