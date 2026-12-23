import { computed } from 'vue'
import { useContentStore } from '~/stores/content'
import { MAX_WEEKS, WEEKDAY_KEYS, buildHeatmapGrid, countNotesByDay } from '~/utils/heatmap'

/**
 * 更新热力图的响应式数据源。
 *
 * 只负责「store 里的笔记 → 热力图矩阵」这一段，不含任何图表样式：
 * 组件拿到的 `grid` 拍平后喂给 TanStack Charts 的 `cell` 标记。
 */
export function useUpdateHeatmap() {
  const store = useContentStore()
  const { t } = useI18n()

  /** 周标签跟着语言走（顺序固定周一 → 周日，由 WEEKDAY_KEYS 决定） */
  const weekdayLabels = computed(() => WEEKDAY_KEYS.map((key) => t(`weekday.${key}`)))

  /** 每天更新了几篇（只统计 frontmatter 写了 `date` 的） */
  const counts = computed(() => countNotesByDay(store.documents.map((doc) => doc.date)))

  /** 日历矩阵：行 = 周一..周日，列 = 周 */
  const grid = computed(() =>
    buildHeatmapGrid(counts.value, {
      maxWeeks: MAX_WEEKS,
      weekdayLabels: weekdayLabels.value
    })
  )

  /** 有没有任何带日期的笔记 —— 没有的话组件显示占位文案 */
  const hasData = computed(() => grid.value.columns > 0)

  return { grid, hasData }
}
