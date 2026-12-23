import { createToaster } from '@ark-ui/vue/toast'

/**
 * 全站唯一的 Ark UI Toaster 实例（底部居中轻提示）。
 */
export const noticeToaster = createToaster({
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
  const message = useState('notice-message', () => '')

  function notify(text: string) {
    message.value = text
    noticeToaster.dismiss()
    noticeToaster.create({
      description: text,
      duration: 2000
    })
  }

  function clear() {
    message.value = ''
    noticeToaster.dismiss()
  }

  return { message, toaster: noticeToaster, notify, clear }
}
