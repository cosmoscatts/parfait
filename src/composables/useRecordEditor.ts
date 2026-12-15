import { t } from '~/i18n'
import type { Result } from '~/types'

export function useRecordEditor() {
  const router = useRouter()
  const auth = useAuthStore()
  const saving = ref(false)
  const modalVisible = ref(false)

  async function submit(action: () => Promise<Result>, message: string) {
    if (saving.value) return false
    saving.value = true
    try {
      const result = await action()
      if (result.code !== 0) {
        Message.error(result.message || t('操作失败'))
        return false
      }
      modalVisible.value = false
      if (!auth.refreshSession()) {
        Message.warning(t('账号或权限发生变化，请重新登录'))
        await router.replace('/login')
        return false
      }
      Message.success(message)
      return true
    } catch {
      Message.error(t('操作失败，请检查浏览器存储和安全上下文'))
      return false
    } finally {
      saving.value = false
    }
  }

  return { saving, modalVisible, submit }
}
