<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Popover } from '@ark-ui/vue/popover'
import { gsap } from 'gsap'
import { useContentStore } from '~/stores/content'
import { useScrollHeaderContext } from '~/components/scroll-hide-header/scroll-hide-header.context'
import styles from '~~/.storybook/modules/TypeDropdown.module.scss'

const store = useContentStore()
const { t } = useI18n()

const panelRef = ref<HTMLElement | { $el?: HTMLElement } | null>(null)
const open = ref(false)
const scrollHeader = useScrollHeaderContext(null)

// 面板展开期间锁住顶栏：滚动页面时顶栏不能收起，否则浮层会跟着位移/被藏掉
watch(open, (isOpen) => {
  scrollHeader?.value.setLock('type-dropdown', isOpen)
})

/** 展开后让 tag 选项依次弹进来；back.out(2) 的 2 是过冲幅度，stagger 0.02 = 每个晚 20ms */
async function handleOpenChange(details: { open: boolean }) {
  open.value = details.open
  if (!details.open) return

  await nextTick()

  const raw = panelRef.value
  const rootEl = raw && '$el' in raw ? raw.$el : raw
  const tags = rootEl?.querySelectorAll(`.${styles.item}`)
  if (!tags?.length) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  gsap.from(tags, {
    opacity: 0,
    x: -12,
    duration: 0.4,
    ease: 'back.out(2)',
    stagger: 0.02,
    // 动画结束把内联样式交还给 CSS，别留下 transform
    clearProps: 'transform,opacity'
  })
}

/** 一个都没选 = 看全部 */
const allActive = computed(() => store.activeTypes.length === 0)

const label = computed(() => {
  const picked = store.activeTypes
  if (!picked.length) return t('typeFilter.all')
  if (picked.length === 1) return picked[0]!
  return t('typeFilter.count', { count: picked.length })
})

/** 未选中挂 hover 底色 */
function itemClass(on: boolean) {
  return on
    ? 'bg-light-primary text-light-font-h font-semibold dark:bg-dark-primary dark:text-dark-font-h'
    : 'text-light-font-p hover:bg-light-menu-hover dark:text-dark-font-p dark:hover:bg-dark-menu-hover'
}

function boxClass(on: boolean) {
  return on
    ? 'border-light-primary bg-light-primary text-light-font-h dark:border-dark-primary dark:bg-dark-primary dark:text-dark-font-h'
    : 'border-light-menu-border text-transparent dark:border-dark-menu-border'
}

function selectAll() {
  store.clearTypes()
  open.value = false
}
</script>

<template>
  <div :class="styles.dropdown">
    <Popover.Root
      :open="open"
      :positioning="{ placement: 'bottom-start', gutter: 6 }"
      lazy-mount
      unmount-on-exit
      @open-change="handleOpenChange"
    >
      <Popover.Trigger
        class="flex h-10 cursor-pointer items-center gap-2 rounded-2xl border px-3 text-[13px] transition-all"
        :class="[
          styles.trigger,
          allActive
            ? 'border-light-menu-border bg-light-menu text-light-font-p hover:bg-light-menu-hover dark:border-dark-menu-border dark:bg-dark-menu dark:text-dark-font-p dark:hover:bg-dark-menu-hover'
            : 'border-light-primary bg-light-primary font-semibold text-light-font-h dark:border-dark-primary dark:bg-dark-primary dark:text-dark-font-h'
        ]"
        aria-haspopup="listbox"
      >
        <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M2 4h12M4.5 8h7M7 12h2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>

        <span class="max-w-28 truncate" :class="styles.label">{{ label }}</span>

        <svg class="h-3 w-3 shrink-0" :class="styles.caret" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M2 4.5 6 8.5 10 4.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </Popover.Trigger>

      <Teleport to="body">
        <Popover.Positioner :class="styles.positioner">
          <Popover.Content
            ref="panelRef"
            :class="styles.panel"
            role="listbox"
            aria-multiselectable="true"
            :aria-label="$t('typeFilter.label')"
          >
            <button type="button" :class="[styles.item, itemClass(allActive)]" @click="selectAll">
              <span :class="[styles.box, boxClass(allActive)]" aria-hidden="true">✓</span>
              <span class="flex-1 text-left">{{ $t('typeFilter.all') }}</span>
              <span class="text-light-accent dark:text-dark-accent" :class="styles.count">
                {{ store.totalCount }}
              </span>
            </button>

            <div class="my-1 h-px bg-light-menu-border dark:bg-dark-menu-border" />

            <button
              v-for="type in store.types"
              :key="type"
              type="button"
              role="option"
              :aria-selected="store.isTypeActive(type)"
              :class="[styles.item, itemClass(store.isTypeActive(type))]"
              @click="store.toggleType(type)"
            >
              <span :class="[styles.box, boxClass(store.isTypeActive(type))]" aria-hidden="true">
                ✓
              </span>
              <span class="flex-1 truncate text-left">{{ type }}</span>
              <span class="text-light-accent dark:text-dark-accent" :class="styles.count">
                {{ store.typeCounts[type] ?? 0 }}
              </span>
            </button>

            <p
              v-if="!store.types.length"
              class="px-2 py-1.5 text-[12px] text-light-font dark:text-dark-font"
            >
              {{ $t('typeFilter.empty') }}
            </p>
          </Popover.Content>
        </Popover.Positioner>
      </Teleport>
    </Popover.Root>
  </div>
</template>
