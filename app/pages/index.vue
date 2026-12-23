<script setup lang="ts">
import type { ContentMeta } from '~/types/markdown'
import { useContentStore } from '~/stores/content'
import ArticleContainer from '~/components/article-container/ArticleContainer.vue'
import Search from '~/components/Search.vue'
import TypeDropdown from '~/components/TypeDropdown.vue'
import ScrollHideHeader from '~/components/scroll-hide-header/ScrollHideHeader.vue'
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

if (import.meta.prerender && pages.value) {
  // Nitro 的 crawlLinks 会把带点号的路径（如 xxx.toolkit）当成静态文件扩展名跳过，
  // 这里直接登记全部文章路由，避免少数文章漏生成。
  prerenderRoutes(pages.value.map((item) => item.path))
}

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
    <!-- 固定在顶部：半透明底 + backdrop-blur；向下滚动收起、向上滚动放下 -->
    <ScrollHideHeader class="filter-bar">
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
    </ScrollHideHeader>

    <div class="container index-body">
      <GsapMarquee class="marquee-strip" />

      <ArticleContainer
        :items="store.filteredSummaries"
        :total-count="store.totalCount"
        :externally-filtered="store.hasFilters"
        @clear-filters="store.clearFilters()"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
// 筛选条总高：上下内边距 0.75rem×2 + 载体高度 h-10(2.5rem)
$filter-bar-h: 4rem;

// 右侧扇形导轨占位：13.5rem 扇形 + 0.5rem 贴边 + 0.75rem 间距 ≈ 15rem
$rail-reserve: 15rem;

// md 起导轨显示（doc-link 是 hidden md:block）。容器不改居中逻辑，
// 只把右侧内边距让给导轨，内容区自然居中在「视口 − 导轨」的剩余空间里，
// 容器宽度随之在各断点收窄（768 / 1024 / 1280 / 1536+ 都不会压到导轨）。
@media (width >= 768px) {
  .filter-bar__inner,
  .index-body {
    padding-right: calc(1rem + #{$rail-reserve});
  }
}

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
</style>
