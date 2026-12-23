<script setup lang="ts">
import type { ContentMeta } from '~/types/markdown'
import { useContentStore } from '~/stores/content'
import BlogCard from '~/components/BlogCard.vue'
import Search from '~/components/Search.vue'
import TypeDropdown from '~/components/TypeDropdown.vue'
import GsapMarquee from '~/components/gsap/GsapMarquee.vue'
import chartIcon from '~/assets/image/align-bottom-svgrepo-com.svg'
import { useSiteMeta } from '~/composables/useSiteMeta'

const { t } = useI18n()
const { pageTitle, siteDescription } = useSiteMeta()
const store = useContentStore()

const { data: pages } = await useAsyncData<ContentMeta[]>(
  'pages-list',
  () => $fetch<ContentMeta[]>('/api/content/list.json'),
  {
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
  }
)

watchEffect(() => {
  if (pages.value) {
    store.setDocuments(pages.value)
  }
})

// 列表页只有站点名，不挂「· 站点名」尾巴
useSeoMeta({
  title: () => pageTitle(t('home.seoTitle')),
  description: () => siteDescription.value
})

definePageMeta({
  layout: 'index-layout'
})

const showDialog = ref(false)

/** 图表按钮图标：走 mask 上色，颜色跟着按钮文字（currentColor）一起随主题 / hover 变 */
const chartIconStyle = {
  '-webkit-mask-image': `url("${chartIcon}")`,
  'mask-image': `url("${chartIcon}")`
}
</script>

<template>
  <div class="index-page">
    <ClientOnly><ChartDialog v-model="showDialog" /></ClientOnly>
    <!-- 固定在顶部：半透明底 + backdrop-blur，卡片从下面滚过时在衔接处被糊掉 -->
    <header class="filter-bar">
      <div class="container filter-bar__inner">
        <TypeDropdown />
        <Search />
        <button
          type="button"
          class="btn chart-btn"
          aria-haspopup="dialog"
          :aria-label="t('home.chartButtonAria')"
          @click="showDialog = true"
        >
          <span class="chart-btn__icon" :style="chartIconStyle" aria-hidden="true" />
          <span class="chart-btn__label">{{ t('home.chartButton') }}</span>
        </button>
      </div>
    </header>

    <div class="container index-body">
      <GsapMarquee class="marquee-strip" />

      <p class="filter-meta text-light-font dark:text-dark-font">
        <span v-if="store.hasFilters">
          {{ t('home.filtered', { shown: store.filteredCount, total: store.totalCount }) }}
          <button
            type="button"
            class="filter-reset cursor-pointer text-light-accent underline hover:text-light-font-h dark:text-dark-accent dark:hover:text-dark-font-h"
            @click="store.clearFilters()"
          >
            {{ t('home.clearFilters') }}
          </button>
        </span>
        <span v-else>{{ t('home.totalDocs', { total: store.totalCount }) }}</span>
      </p>
      <BlogCard
        v-for="item in store.filteredSummaries"
        :key="item.path"
        :path="item.path"
        :date="item.date"
      >
        <template #title>{{ item.title }}</template>
        <template #summary>{{ item.description }}</template>
      </BlogCard>

      <p
        v-if="store.hasFilters && !store.filteredCount"
        class="empty text-light-font dark:text-dark-font"
      >
        {{ t('home.empty') }}
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// 筛选条总高：上下内边距 0.75rem×2 + 载体高度 h-10(2.5rem)
$filter-bar-h: 4rem;

.filter-bar {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 50;
  padding-block: 0.75rem;
  /* 半透明底跟着主题翻（main.css 的 --ui-backdrop） */
  background-color: var(--ui-backdrop);
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);

  // 衔接处：往下一小段继续磨砂并渐隐，避免出现生硬的横线
  // &::after {
  //   content: '';
  //   position: absolute;
  //   top: 100%;
  //   left: 0;
  //   right: 0;
  //   height: 1.25rem;
  //   pointer-events: none;
  //   background: linear-gradient(to bottom, var(--ui-backdrop), transparent);
  //   backdrop-filter: blur(10px);
  //   -webkit-backdrop-filter: blur(10px);
  //   -webkit-mask-image: linear-gradient(to bottom, #000, transparent);
  //   mask-image: linear-gradient(to bottom, #000, transparent);
  // }
}

// 用 .container 保证搜索框与下方正文左对齐
.filter-bar__inner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

// 给固定条让位
.index-body {
  padding-block: calc(#{$filter-bar-h} + 1.25rem) 3rem;
}

// 技术栈跑马灯：和页面同底色，只靠上下两根发丝线分隔；下面留点距离给统计行
.marquee-strip {
  margin-bottom: 1.25rem;
}

.chart-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.375rem;
}

// 内联 SVG 走 mask：单色图标，用 background-color 上色（currentColor = .btn 的文字色）
.chart-btn__icon {
  display: inline-block;
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  background-color: currentColor;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: contain;
  mask-size: contain;
}

// 窄屏收成纯图标，跟 Search / TypeDropdown 的响应式行为对齐
@media (width < 640px) {
  .chart-btn__label {
    display: none;
  }
}

.filter-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  font-size: 0.8125rem;
}

.empty {
  padding: 2rem 0;
  text-align: center;
  font-size: 0.875rem;
}
</style>
