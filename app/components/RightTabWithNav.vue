<!-- app/components/RightTabWithNav.vue -->
<!-- 文档列表导航：扇形里是全部文档，跟随页面滚动（driver="window"） -->
<script setup lang="ts">
import { computed } from 'vue'
import { useContentStore } from '~/stores/content'
import FanVirtualList from '~/components/FanVirtualList.vue'
import RightRail from '~/components/RightRail.vue'
import { canonicalPath } from '~/utils/path'
import styles from '~~/.storybook/modules/RightTabWithNav.module.scss'

const store = useContentStore()
const route = useRoute()

// 跟着筛选走：关键词 / 类型一变，扇形里的文档也跟着收窄（filteredSummaries 已在 store 里算好）
const items = computed(() => store.filteredSummaries)

// route.path 带编码和尾斜杠，item.path 是解码原文，先规范再比
const currentPath = computed(() => canonicalPath(route.path))

function isActive(path: string) {
  return currentPath.value === path
}
</script>

<template>
  <RightRail>
    <FanVirtualList
      :class="styles.fan"
      :items="items"
      driver="window"
      :item-height="56"
      :radius="520"
      :max-angle="40"
      :fade="0.85"
      orientation="tangent"
      :anchor-x="0.62"
      :anchor-y="0.5"
    >
      <template #default="{ item, active }">
        <NuxtLink
          :to="item.path"
          class="doc-link hidden truncate md:block"
          :class="[
            styles['doc-link'],
            {
              [styles['doc-link--front']]: active,
              [styles['doc-link--active']]: isActive(item.path)
            }
          ]"
        >
          {{ item.title }}
        </NuxtLink>
      </template>
    </FanVirtualList>
  </RightRail>
</template>
