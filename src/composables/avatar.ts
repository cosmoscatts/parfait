import { t } from '~/i18n'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024

// 上传控件只负责选图，持久化可跨刷新读取的内容，避免保存临时 blob 地址。
export function useAvatarReader(apply: (url: string) => void) {
  let reader: FileReader | undefined
  const reading = ref(false)
  onScopeDispose(() => reader?.abort())

  function readAvatar(file: File) {
    if (!file.type.startsWith('image/')) {
      Message.error(t('请上传图片'))
      return false
    }
    if (file.size > MAX_AVATAR_BYTES) {
      Message.error(t('头像图片大小不能超过 2MB'))
      return false
    }
    reader?.abort()
    reader = new FileReader()
    reading.value = true
    reader.onload = () => {
      if (typeof reader?.result === 'string') apply(reader.result)
    }
    reader.onerror = () => Message.error(t('图片读取失败'))
    reader.onloadend = () => reading.value = false
    reader.readAsDataURL(file)
    return false
  }

  return { readAvatar, reading }
}
