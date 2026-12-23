import { createToaster } from '@ark-ui/vue/toast'

/**
 * 全站唯一的 Ark UI Toaster 实例（底部居中轻提示）。
 */
const noticeToaster = createToaster({
  placement: 'bottom',
  overlap: true,
  gap: 8,
  duration: 2000,
  offsets: '4.5rem'
})

/**
 * 轻提示（toast）。
 */
export function useNotice() {
  function notify(text: string) {
    noticeToaster.dismiss()
    noticeToaster.create({
      description: text,
      duration: 2000
    })
  }

  return { toaster: noticeToaster, notify }
}
