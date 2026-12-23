import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { createContext } from '@ark-ui/vue'
import { normalizeProps, useMachine } from '@zag-js/vue'
import {
  articleContainerMachine,
  connect,
  type ArticleContainerApi,
  type ArticleContainerProps
} from './article-container.machine'

/** 文章容器：useMachine 持有唯一状态源，api 随 props 响应式重算 */
export function useArticleContainer(props: MaybeRefOrGetter<Partial<ArticleContainerProps>> = {}) {
  const service = useMachine(
    articleContainerMachine,
    computed(() => toValue(props))
  )
  const api = computed(() => connect(service, normalizeProps))

  return { service, api }
}

/** 卡片通过 context 读取容器的 api，不需要再逐层传 props */
const [ArticleContainerProvider, useArticleContainerContext] =
  createContext<ComputedRef<ArticleContainerApi> | null>('ArticleContainerContext')

export { ArticleContainerProvider, useArticleContainerContext }
