<script setup lang="ts">
import { computed } from 'vue'
import { useWindowScroll } from '@vueuse/core'
import topIcon from '~/assets/image/top-svgrepo-com.svg'
import styles from '~~/.storybook/modules/BackToTop.module.scss'

const { y } = useWindowScroll()

const visible = computed(() => y.value > 240)

const iconStyle = {
  '-webkit-mask-image': `url("${topIcon}")`,
  'mask-image': `url("${topIcon}")`
}

function toTop() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <ClientOnly>
    <Transition
      :enter-active-class="styles['btt-enter-active']"
      :leave-active-class="styles['btt-leave-active']"
      :enter-from-class="styles['btt-enter-from']"
      :leave-to-class="styles['btt-leave-to']"
    >
      <div v-show="visible" :class="styles['back-to-top']">
        <div class="container" :class="styles['back-to-top__inner']">
          <button
            type="button"
            class="btn"
            :class="styles['back-to-top__btn']"
            :aria-label="$t('actions.backToTop')"
            @click="toTop"
          >
            <span :class="styles['back-to-top__icon']" :style="iconStyle" aria-hidden="true" />
            <span :class="styles['back-to-top__label']">{{ $t('actions.backToTop') }}</span>
          </button>
        </div>
      </div>
    </Transition>
  </ClientOnly>
</template>
