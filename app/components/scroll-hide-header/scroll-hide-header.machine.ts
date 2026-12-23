import { createAnatomy } from '@zag-js/anatomy'
import { createMachine, type MachineSchema, type Service } from '@zag-js/core'
import type { NormalizeProps } from '@zag-js/types'
import type { PropTypes } from '@zag-js/vue'

/** 顶栏 anatomy：只有一个根节点，data-state 用来驱动收起/展开 */
export const anatomy = createAnatomy('scroll-header').parts('root')
export const parts = anatomy.build()

export type ScrollHeaderProps = {
  id: string
  /** 向下累计滚动超过多少像素才收起 */
  threshold: number
  /** 向上累计滚动超过多少像素才展开 */
  revealThreshold: number
  /** 距页面顶部多少像素内始终展开 */
  topOffset: number
  disabled: boolean
}

export type ScrollHeaderState = 'visible' | 'hidden'

export type ScrollHeaderContext = {
  /** 上一次采样到的 window.scrollY */
  lastY: number
  /** 当前这一轮向下滚动累计的像素 */
  downDistance: number
  /** 当前这一轮向上滚动累计的像素 */
  upDistance: number
  /** 临时锁定原因（例如下拉打开、焦点在顶栏内），任意一个为 true 时不允许收起 */
  locks: Record<string, boolean>
}

export type ScrollHeaderEvent = {
  type: 'SCROLL' | 'SYNC' | 'SET_LOCK' | 'SHOW' | 'HIDE'
  y?: number
  key?: string
  locked?: boolean
}

export type ScrollHeaderAction = 'recordScroll' | 'accumulateScroll' | 'resetDistance' | 'applyLock'

export type ScrollHeaderGuard = 'canHide' | 'shouldReveal' | 'lockAdded' | 'canHideNow'

export type ScrollHeaderEffect = 'trackScroll'

export interface ScrollHeaderSchema extends MachineSchema {
  props: ScrollHeaderProps
  context: ScrollHeaderContext
  state: ScrollHeaderState
  event: ScrollHeaderEvent
  action: ScrollHeaderAction
  guard: ScrollHeaderGuard
  effect: ScrollHeaderEffect
}

const hasActiveLock = (locks: Record<string, boolean>) => Object.values(locks).some(Boolean)

export const scrollHeaderMachine = createMachine<ScrollHeaderSchema>({
  props: ({ props }) => ({
    id: props.id ?? 'scroll-header',
    threshold: props.threshold ?? 14,
    revealThreshold: props.revealThreshold ?? 8,
    topOffset: props.topOffset ?? 4,
    disabled: props.disabled ?? false
  }),

  context: ({ bindable }) => ({
    lastY: bindable<number>(() => ({ defaultValue: 0 })),
    downDistance: bindable<number>(() => ({ defaultValue: 0 })),
    upDistance: bindable<number>(() => ({ defaultValue: 0 })),
    locks: bindable<Record<string, boolean>>(() => ({ defaultValue: {} }))
  }),

  initialState: () => 'visible',

  effects: ['trackScroll'],

  // 锁、显式显示/隐藏、基线同步在各状态下行为一致，放顶层做兜底转移
  on: {
    SET_LOCK: [
      { guard: 'lockAdded', target: 'visible', actions: ['applyLock', 'resetDistance'] },
      { actions: ['applyLock'] }
    ],
    SHOW: { target: 'visible', actions: ['resetDistance'] },
    HIDE: { guard: 'canHideNow', target: 'hidden', actions: ['resetDistance'] },
    SYNC: { actions: ['recordScroll'] }
  },

  states: {
    visible: {
      on: {
        SCROLL: [
          { guard: 'canHide', target: 'hidden', actions: ['recordScroll'] },
          { actions: ['accumulateScroll'] }
        ]
      }
    },
    hidden: {
      on: {
        SCROLL: [
          { guard: 'shouldReveal', target: 'visible', actions: ['recordScroll'] },
          { actions: ['accumulateScroll'] }
        ]
      }
    }
  },

  implementations: {
    guards: {
      canHide: ({ context, event, prop }) => {
        if (prop('disabled')) return false
        if (hasActiveLock(context.get('locks'))) return false

        const y = event.y ?? 0
        const lastY = context.get('lastY')
        if (y <= prop('topOffset') || y <= lastY) return false

        return context.get('downDistance') + (y - lastY) >= prop('threshold')
      },

      shouldReveal: ({ context, event, prop }) => {
        if (prop('disabled')) return true
        if (hasActiveLock(context.get('locks'))) return true

        const y = event.y ?? 0
        if (y <= prop('topOffset')) return true

        const lastY = context.get('lastY')
        if (y >= lastY) return false

        return context.get('upDistance') + (lastY - y) >= prop('revealThreshold')
      },

      lockAdded: ({ event }) => Boolean(event.locked),

      canHideNow: ({ context, prop }) => !prop('disabled') && !hasActiveLock(context.get('locks'))
    },

    actions: {
      /** 状态切换时重设基线：lastY 对齐当前 y，两个方向累计清零 */
      recordScroll: ({ context, event }) => {
        context.set('lastY', event.y ?? 0)
        context.set('downDistance', 0)
        context.set('upDistance', 0)
      },

      /** 保持原状态时累计同一方向的滚动量，反向则清零重新计 */
      accumulateScroll: ({ context, event }) => {
        const y = event.y ?? 0
        const lastY = context.get('lastY')
        const delta = y - lastY

        if (delta > 0) {
          context.set('downDistance', context.get('downDistance') + delta)
          context.set('upDistance', 0)
        } else if (delta < 0) {
          context.set('upDistance', context.get('upDistance') - delta)
          context.set('downDistance', 0)
        }

        context.set('lastY', y)
      },

      resetDistance: ({ context }) => {
        context.set('downDistance', 0)
        context.set('upDistance', 0)
      },

      applyLock: ({ context, event }) => {
        const key = event.key
        if (!key) return

        const next = { ...context.get('locks') }
        if (event.locked) {
          next[key] = true
          context.set('locks', next)
        } else {
          context.set(
            'locks',
            Object.fromEntries(Object.entries(next).filter(([lockKey]) => lockKey !== key))
          )
        }
      }
    },

    effects: {
      trackScroll: ({ send, scope }) => {
        const win = scope.getWin()
        let frame = 0

        const schedule = () => {
          if (frame) return
          frame = win.requestAnimationFrame(() => {
            frame = 0
            send({ type: 'SCROLL', y: win.scrollY })
          })
        }

        // 刷新后浏览器可能恢复滚动位置，先对齐基线，避免把“恢复”误判成用户向下滚
        send({ type: 'SYNC', y: win.scrollY })
        win.addEventListener('scroll', schedule, { passive: true })

        return () => {
          win.removeEventListener('scroll', schedule)
          if (frame) win.cancelAnimationFrame(frame)
        }
      }
    }
  }
})

export function connect(
  service: Service<ScrollHeaderSchema>,
  normalize: NormalizeProps<PropTypes>
) {
  const { state, context, send, prop } = service
  const hidden = state.matches('hidden')
  const locks = context.get('locks')

  return {
    hidden,
    locked: Object.values(locks).some(Boolean),

    /** 临时锁：例如下拉展开时传 ('type-dropdown', true) */
    setLock(key: string, locked: boolean) {
      send({ type: 'SET_LOCK', key, locked })
    },

    show() {
      send({ type: 'SHOW' })
    },

    hide() {
      send({ type: 'HIDE' })
    },

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs,
        id: prop('id'),
        'data-state': hidden ? 'hidden' : 'visible',
        // normalizeProps 会把 onFocus/onBlur 映射成可冒泡的 focusin/focusout
        onFocus() {
          send({ type: 'SET_LOCK', key: 'focus', locked: true })
        },
        onBlur(event: FocusEvent) {
          const root = event.currentTarget as HTMLElement | null
          const next = event.relatedTarget as Node | null
          if (root && next && root.contains(next)) return
          send({ type: 'SET_LOCK', key: 'focus', locked: false })
        }
      })
    }
  }
}

export type ScrollHeaderApi = ReturnType<typeof connect>
