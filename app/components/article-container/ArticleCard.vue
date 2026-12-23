<script setup lang="ts">
import { computed } from 'vue'
import type { ArticleContainerItem } from './article-container.types'
import { useArticleContainerContext } from './article-container.context'
import styles from '~~/.storybook/modules/ArticleContainer.module.scss'

const props = defineProps<{ item: ArticleContainerItem }>()

const api = useArticleContainerContext()
const tags = computed(() => props.item.tags ?? [])
const hasMeta = computed(() => Boolean(props.item.date || props.item.readingTime))
</script>

<template>
  <article v-bind="api?.getCardProps()" :class="styles.card" :data-tags="tags.join(',')">
    <header :class="styles.cardHeader">
      <h2 :class="styles.cardTitle">
        <NuxtLink :to="item.path" :class="styles.titleLink">
          {{ item.title || $t('card.defaultTitle') }}
        </NuxtLink>
      </h2>

      <div v-if="hasMeta" :class="styles.cardMeta">
        <time v-if="item.date" :datetime="item.date">{{ item.date }}</time>
        <span v-if="item.date && item.readingTime" aria-hidden="true">·</span>
        <span v-if="item.readingTime">
          {{ $t('articleContainer.readMinutes', { minutes: item.readingTime }) }}
        </span>
      </div>
    </header>

    <div>
      <p :class="styles.summary">{{ item.description || $t('card.defaultSummary') }}</p>
    </div>

    <footer :class="styles.cardFooter">
      <div :class="styles.cardTags">
        <span v-for="tag in tags" :key="tag" :class="styles.tagButton"># {{ tag }}</span>
      </div>

      <NuxtLink :to="item.path" :class="styles.readLink">
        <span>{{ $t('articleContainer.readNote') }}</span>
        <svg :class="styles.readIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12h14m-6-6 6 6-6 6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </NuxtLink>
    </footer>
  </article>
</template>
