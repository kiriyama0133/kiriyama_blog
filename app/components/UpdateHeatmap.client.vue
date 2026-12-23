<template>
  <div ref="wrapper" :class="styles['update-heatmap']">
    <div :class="styles.head">
      <h3 :class="styles['head__title']">{{ t('heatmap.title') }}</h3>
      <p :class="styles['head__meta']">{{ meta }}</p>
    </div>

    <template v-if="hasData && layoutWidth > 0">
      <div :class="styles['chart-wrap']" :style="{ width: `${layoutWidth}px` }">
        <Chart
          :definition="heatmapDefinition"
          :width="layoutWidth"
          :height="CHART_HEIGHT"
          :aria-label="t('heatmap.title')"
        >
          <template #tooltipBody="{ points }">
            <div v-if="points[0]?.datum" :class="styles['tooltip-card']">
              <div :class="styles['tooltip-heading']">
                {{
                  t('heatmap.tooltipDate', {
                    date: points[0].datum.date || '—',
                    weekday: points[0].datum.weekday
                  })
                }}
              </div>
              <div :class="styles['tooltip-row']">
                <span
                  :class="styles['tooltip-swatch']"
                  :style="{ backgroundColor: points[0].color || palette.cold }"
                />
                <span>{{ t('heatmap.tooltipCount', { count: points[0].datum.count }) }}</span>
              </div>
            </div>
          </template>
        </Chart>

        <div :class="styles.legend" aria-hidden="true">
          <span>0</span>
          <span
            v-for="(swatch, idx) in legendSwatches"
            :key="idx"
            :class="styles['legend-swatch']"
            :style="{ backgroundColor: swatch }"
          />
          <span>{{ grid.maxCount }}</span>
        </div>
      </div>
    </template>

    <p v-else-if="!hasData" :class="styles.empty">{{ t('heatmap.empty') }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { cell, defineChart } from '@tanstack/charts'
import type { ChartColorScale } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart } from '@tanstack/charts/vue'
import { useElementSize } from '@vueuse/core'
import { useUpdateHeatmap } from '~/composables/useUpdateHeatmap'
import { shiftDayKey } from '~/utils/heatmap'
import styles from '~~/.storybook/modules/UpdateHeatmap.module.scss'

interface CalendarCellDatum {
  week: string
  weekday: string
  date: string
  count: number
}

const MAX_CHART_WIDTH = 560
const CELL_TARGET = 15
const CHART_CHROME = 44
const CHART_HEIGHT = 138

const { t } = useI18n()
const { grid, hasData } = useUpdateHeatmap()

const wrapper = ref<HTMLElement | null>(null)
const { width: availableWidth } = useElementSize(wrapper)

const layoutWidth = computed(() => {
  const ideal = grid.value.columns * CELL_TARGET + CHART_CHROME
  const available = availableWidth.value || MAX_CHART_WIDTH
  return Math.round(Math.max(240, Math.min(ideal, available, MAX_CHART_WIDTH)))
})

const meta = computed(() => {
  if (!hasData.value) return ''
  const { start, end, activeDays, total } = grid.value
  return t('heatmap.meta', { start, end, days: activeDays, total })
})

const { isDark } = useTheme()
const palette = ref({
  cold: '#e7e5d6',
  hot: '#7d8065',
  foreground: '#212122',
  muted: '#6e6e70',
  grid: '#e0e0f0'
})

function readPalette() {
  if (!import.meta.client) return
  const cs = getComputedStyle(document.documentElement)
  const pick = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
  palette.value = {
    cold: pick('--ui-heat-cold', '#e7e5d6'),
    hot: pick('--ui-heat-hot', '#7d8065'),
    foreground: pick('--ui-text', '#212122'),
    muted: pick('--ui-text-muted', '#6e6e70'),
    grid: pick('--ui-line', '#e0e0f0')
  }
}

onMounted(readPalette)
watch(isDark, readPalette)

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean
  const num = Number.parseInt(full, 16)
  if (Number.isNaN(num)) return [125, 128, 101]
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function mixHex(a: string, b: string, ratio: number): string {
  const [r1, g1, b1] = parseHex(a)
  const [r2, g2, b2] = parseHex(b)
  const lerp = (x: number, y: number) => Math.round(x + (y - x) * ratio)
  return `rgb(${lerp(r1, r2)}, ${lerp(g1, g2)}, ${lerp(b1, b2)})`
}

const legendSwatches = computed(() =>
  [0, 0.25, 0.5, 0.75, 1].map((step) => mixHex(palette.value.cold, palette.value.hot, step))
)

/** 将 7×N 矩阵拍平为 TanStack Charts `cell` 可直接消费的日历单元格列表 */
const calendarCells = computed<CalendarCellDatum[]>(() => {
  const { dataset, columnDates, yLabels } = grid.value
  const items: CalendarCellDatum[] = []

  dataset.forEach((row, rowIndex) => {
    const weekday = yLabels[rowIndex] ?? row.name
    row.values.forEach((value, colIndex) => {
      if (value === null) return
      const monday = columnDates[colIndex] ?? ''
      items.push({
        week: `w${colIndex}`,
        weekday,
        date: monday ? shiftDayKey(monday, rowIndex) : '',
        count: value
      })
    })
  })

  return items
})

/**
 * 热力格子的连续色阶：0 → cold，maxCount → hot。
 * 走自定义 color resolver，不额外引入 d3-scale；颜色仍由 CSS 变量读取的调色板决定。
 */
const heatColorScale: ChartColorScale = {
  id: 'heat-gradient',
  resolve: ({ values, range }) => {
    const numeric = values.filter(
      (value): value is number => typeof value === 'number' && Number.isFinite(value)
    )
    const upper = Math.max(1, ...numeric)
    const cold = range?.[0] ?? palette.value.cold
    const hot = range?.[1] ?? palette.value.hot
    const mapColor = (count: number) => mixHex(cold, hot, Math.max(0, Math.min(1, count / upper)))
    return {
      type: 'continuous',
      kind: 'continuous',
      domain: [0, upper],
      range: [cold, hot],
      map: (value) => (typeof value === 'number' && Number.isFinite(value) ? mapColor(value) : cold)
    }
  }
}

const heatmapDefinition = computed(() => {
  const { columns, xLabels, yLabels } = grid.value
  const weekKeys = Array.from({ length: columns }, (_, i) => `w${i}`)
  const monthLabelMap = new Map<string, string>(
    weekKeys.map((key, idx) => [key, xLabels[idx] ?? ''])
  )

  return defineChart({
    marks: [
      cell(calendarCells.value, {
        x: 'week',
        y: 'weekday',
        color: 'count',
        inset: 1.5,
        radius: 2.5
      })
    ],
    scales: {
      x: {
        scale: () => scaleBand().domain(weekKeys).padding(0.08),
        grid: false,
        axis: {
          line: false,
          ticks: false,
          tickLabels: {
            format: (v) => monthLabelMap.get(String(v)) ?? ''
          }
        }
      },
      y: {
        scale: () => scaleBand().domain(yLabels).padding(0.08),
        reverse: true,
        grid: false,
        axis: {
          line: false,
          ticks: false
        }
      }
    },
    color: {
      resolver: heatColorScale
    },
    layout: {
      margin: { top: 4, right: 4, bottom: 20, left: 26 }
    },
    theme: {
      background: 'transparent',
      foreground: palette.value.foreground,
      muted: palette.value.muted,
      grid: palette.value.grid,
      palette: [palette.value.cold, palette.value.hot]
    },
    tooltip
  })
})
</script>
