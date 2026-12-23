<template>
  <button
    type="button"
    class="btn shadow-lg flex items-center justify-center"
    :title="$t('actions.share')"
    :aria-label="$t('actions.share')"
    @click="shareNote"
  >
    <span :class="styles.icon" :style="shareIconStyle" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import shareImg from '~/assets/image/share-nodes-svgrepo-com.svg'
import { useShareNote } from '~/composables/useShareNote'
import styles from '~~/.storybook/modules/ShareButton.module.scss'

const { shareNote } = useShareNote()

const shareIconStyle = {
  '-webkit-mask-image': `url("${shareImg}")`,
  'mask-image': `url("${shareImg}")`
}
</script>
