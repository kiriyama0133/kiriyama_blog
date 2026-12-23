import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { createContext } from '@ark-ui/vue'
import { normalizeProps, useMachine } from '@zag-js/vue'
import {
  connect,
  scrollHeaderMachine,
  type ScrollHeaderApi,
  type ScrollHeaderProps
} from './scroll-hide-header.machine'

/**
 * 滚动隐藏顶栏：useMachine 持有唯一状态源（visible / hidden），api 随状态响应式重算。
 */
export function useScrollHeader(props: MaybeRefOrGetter<Partial<ScrollHeaderProps>> = {}) {
  const service = useMachine(
    scrollHeaderMachine,
    computed(() => toValue(props))
  )
  const api = computed(() => connect(service, normalizeProps))

  return { service, api }
}

/**
 * 顶栏内部子组件（如 TypeDropdown）可以拿它临时上锁，
 * 避免交互进行中顶栏被滚走。
 */
const [ScrollHeaderProvider, useScrollHeaderContext] =
  createContext<ComputedRef<ScrollHeaderApi> | null>('ScrollHeaderContext')

export { ScrollHeaderProvider, useScrollHeaderContext }
