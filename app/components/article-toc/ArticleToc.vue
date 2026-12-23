<script setup lang="ts">
import { computed } from 'vue'
import { Toc } from '@ark-ui/vue/toc'
import type { TocItem } from '~/stores/reader'
import styles from '~~/.storybook/modules/ArticleToc.module.scss'

const props = defineProps<{ items: TocItem[] }>()
const { t } = useI18n()

/** Ark TOC 的条目只认 value / depth，文本另外按 id 取 */
const arkItems = computed(() => props.items.map(({ id, depth }) => ({ value: id, depth })))
const textByValue = computed(() => new Map(props.items.map((item) => [item.id, item.text])))
</script>

<template>
  <Toc.Root v-if="arkItems.length" :items="arkItems" :multiple="false" :class="styles.toc">
    <Toc.Title :class="styles.title">{{ t('toc.title') }}</Toc.Title>
    <Toc.Nav :class="styles.nav">
      <Toc.List :class="styles.list">
        <Toc.Item v-for="item in arkItems" :key="item.value" :item="item" :class="styles.item">
          <Toc.Link :href="`#${item.value}`" :class="styles.link">
            {{ textByValue.get(item.value) }}
          </Toc.Link>
        </Toc.Item>
      </Toc.List>
    </Toc.Nav>
  </Toc.Root>
</template>
