<template>
  <Dialog v-model="isOpen" :panel-class="styles['chart-dialog']">
    <section :class="styles['category-section']">
      <h3 :class="styles['category-title']">{{ t('chart.categoryTitle') }}</h3>

      <div v-if="store.categories.length" :class="styles['bar-wrap']">
        <Chart :definition="barDefinition" :height="36" :aria-label="t('chart.categoryTitle')">
          <template #tooltipBody="{ points }">
            <div v-if="points[0]?.datum" :class="styles['tooltip-card']">
              <span
                :class="styles['tooltip-dot']"
                :style="{ backgroundColor: points[0].datum.color }"
              />
              <span :class="styles['tooltip-name']">{{ points[0].datum.label }}</span>
              <span :class="styles['tooltip-value']">
                {{ points[0].datum.value }} ({{ points[0].datum.percentage }}%)
              </span>
            </div>
          </template>
        </Chart>
      </div>

      <div v-if="store.categories.length" :class="styles.legend">
        <span v-for="item in store.categories" :key="item.label" :class="styles['legend-item']">
          <span :class="styles['legend-dot']" :style="{ backgroundColor: item.color }" />
          <span :class="styles['legend-name']">{{ item.label }}</span>
          <span :class="styles['legend-meta']">{{ item.value }} ({{ item.percentage }}%)</span>
        </span>
      </div>
    </section>

    <UpdateHeatmap />
  </Dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { barX, defineChart, stack } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart } from '@tanstack/charts/vue'
import type { Categories } from '~/types/categories'
import styles from '~~/.storybook/modules/ChartDialog.module.scss'

// <UpdateHeatmap> 与 <Dialog> 均为 components/*.client.vue，走 Nuxt 自动注册

const store = useContentStore()
const { t } = useI18n()
const { isDark } = useTheme()

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const themeColors = ref({
  foreground: '#212122',
  muted: '#6e6e70',
  grid: '#e0e0f0'
})

function readThemeColors() {
  if (!import.meta.client) return
  const cs = getComputedStyle(document.documentElement)
  const pick = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
  themeColors.value = {
    foreground: pick('--ui-text', '#212122'),
    muted: pick('--ui-text-muted', '#6e6e70'),
    grid: pick('--ui-line', '#e0e0f0')
  }
}

onMounted(readThemeColors)
watch(isDark, readThemeColors)

const barDefinition = computed(() => {
  const rows: Categories[] = store.categories
  return defineChart({
    marks: [
      barX(rows, {
        x: 'value',
        y: () => 'categories',
        color: 'label',
        fill: (d) => d.color,
        layout: stack(),
        maxThickness: 20,
        radius: { end: 6, stack: 'outer' }
      })
    ],
    scales: {
      x: { scale: scaleLinear, axis: false, grid: false },
      y: { scale: () => scaleBand().padding(0), axis: false, grid: false }
    },
    layout: {
      margin: { top: 6, right: 2, bottom: 6, left: 2 }
    },
    theme: {
      background: 'transparent',
      foreground: themeColors.value.foreground,
      muted: themeColors.value.muted,
      grid: themeColors.value.grid,
      palette: rows.map((item) => item.color)
    },
    tooltip
  })
})
</script>
