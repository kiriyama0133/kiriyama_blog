<template>
  <div v-if="canGoBack" class="container fixed z-[55] flex gap-4 p-4">
    <button
      type="button"
      class="btn shadow-lg flex items-center justify-center"
      :title="$t('actions.back')"
      :aria-label="$t('actions.back')"
      @click="goBack()"
    >
      <span :class="styles.icon" :style="returnIconStyle" aria-hidden="true" />
    </button>

    <button
      type="button"
      class="btn shadow-lg flex items-center justify-center"
      :title="$t('actions.share')"
      :aria-label="$t('actions.share')"
      @click="shareNote"
    >
      <span :class="styles.icon" :style="shareIconStyle" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
import returnImg from '~/assets/image/return-svgrepo-com.svg'
import shareImg from '~/assets/image/share-nodes-svgrepo-com.svg'
import { useShareNote } from '~/composables/useShareNote'
import styles from '~~/.storybook/modules/FloatingMenu.module.scss'

const { canGoBack, goBack } = useNavigationStack()
const { shareNote } = useShareNote()

const returnIconStyle = {
  '-webkit-mask-image': `url("${returnImg}")`,
  'mask-image': `url("${returnImg}")`
}

const shareIconStyle = {
  '-webkit-mask-image': `url("${shareImg}")`,
  'mask-image': `url("${shareImg}")`
}
</script>
