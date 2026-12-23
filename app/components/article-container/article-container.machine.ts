import { createAnatomy } from '@zag-js/anatomy'
import { createMachine, type MachineSchema, type Service } from '@zag-js/core'
import type { NormalizeProps } from '@zag-js/types'
import type { PropTypes } from '@zag-js/vue'

/** 文章容器 anatomy：根 / 列表 / 卡片。 */
export const anatomy = createAnatomy('article-container').parts('root', 'list', 'card')
export const parts = anatomy.build()

export type ArticleContainerProps = {
  id: string
}

export type ArticleContainerState = 'idle'

export type ArticleContainerContext = Record<string, never>

export type ArticleContainerEvent = { type: 'NOOP' }

export interface ArticleContainerSchema extends MachineSchema {
  props: ArticleContainerProps
  context: ArticleContainerContext
  state: ArticleContainerState
  event: ArticleContainerEvent
}

export const articleContainerMachine = createMachine<ArticleContainerSchema>({
  props: ({ props }) => ({
    id: props.id ?? 'article-container'
  }),

  context: () => ({}),

  initialState: () => 'idle',

  states: {
    idle: {}
  }
})

export function connect(
  service: Service<ArticleContainerSchema>,
  normalize: NormalizeProps<PropTypes>
) {
  const { prop } = service

  return {
    getRootProps() {
      return normalize.element({
        ...parts.root.attrs,
        id: prop('id')
      })
    },

    getListProps() {
      return normalize.element({ ...parts.list.attrs })
    },

    getCardProps() {
      return normalize.element({ ...parts.card.attrs })
    }
  }
}

export type ArticleContainerApi = ReturnType<typeof connect>
