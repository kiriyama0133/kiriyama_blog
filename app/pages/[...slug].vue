<script setup lang="ts">
import { computed, watch } from 'vue'
import type { TocTree } from '~/stores/reader'
import { flattenToc, useReaderStore } from '~/stores/reader'
import { useSiteMeta } from '~/composables/useSiteMeta'
import { canonicalPath } from '~/utils/path'
import { formatNoteDate } from '~/utils/date'
import { normalizeTags } from '~/utils/tags'
import ArticleToc from '~/components/article-toc/ArticleToc.vue'
import styles from '~~/.storybook/modules/ArticlePage.module.scss'

const route = useRoute()
const reader = useReaderStore()
const { pageTitle } = useSiteMeta()

// 内容库里的 path 是解码原文且无尾斜杠，route.path 可能两者都不是
const contentPath = canonicalPath(route.path)
const contentApiUrl = encodeURI(`/api/content/pages${contentPath}.json`)

if (import.meta.prerender) {
  prerenderRoutes(contentApiUrl)
}

const { data: page } = await useAsyncData(
  'page-' + contentPath,
  () => $fetch<Record<string, unknown>>(contentApiUrl),
  {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
  }
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

interface Article {
  title?: string
  description?: string
  /** frontmatter 原样：date / tags 都存在这一列里（表里没有独立列） */
  meta?: { date?: unknown; tags?: unknown }
  body?: { toc?: TocTree; value?: unknown[] }
}

const article = computed(() => (page.value ?? null) as unknown as Article | null)

/** `YYYY-MM-DD`；没写 frontmatter date 就是空串，模板据此整块不渲染 */
const date = computed(() => formatNoteDate(article.value?.meta?.date))

const tags = computed(() => normalizeTags(article.value?.meta?.tags))

const toc = computed(() => flattenToc(article.value?.body?.toc))

const hasLeadingH1 = computed(() => {
  const nodes = article.value?.body?.value
  if (!Array.isArray(nodes)) return false
  const first = nodes.find((node) => Array.isArray(node) && typeof node[0] === 'string')
  return Array.isArray(first) && first[0] === 'h1'
})

const showTitle = computed(() => !!article.value?.title && !hasLeadingH1.value)

useSeoMeta({
  title: () => pageTitle(article.value?.title),
  description: () => article.value?.description || undefined,
  ogTitle: () => article.value?.title || undefined,
  ogDescription: () => article.value?.description || undefined,
  ogType: 'article'
})

watch(
  article,
  (value) => {
    reader.setArticle({
      path: contentPath,
      title: value?.title,
      description: value?.description,
      toc: value?.body?.toc ?? null
    })
  },
  { immediate: true }
)

definePageMeta({
  layout: 'slug-layout'
})
</script>

<template>
  <div v-if="page" :class="styles.page">
    <div :class="styles.grid">
      <article :class="styles.article">
        <header v-if="showTitle || date || tags.length" :class="styles.header">
          <h1 v-if="showTitle" :class="styles.title">{{ article?.title }}</h1>
          <div v-if="date" :class="styles.meta">
            <time :datetime="date">{{ date }}</time>
          </div>
          <div v-if="tags.length" :class="styles.tags">
            <span v-for="tag in tags" :key="tag" :class="styles.tag"># {{ tag }}</span>
          </div>
        </header>

        <div class="markdown-body" :class="styles.prose">
          <ContentRenderer :value="page" />
        </div>
      </article>

      <aside v-if="toc.length" :class="styles.aside" aria-label="Table of contents">
        <ArticleToc :items="toc" />
      </aside>
    </div>
  </div>
</template>
