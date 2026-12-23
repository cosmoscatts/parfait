import { t } from '~/i18n'
import type { Result } from '~/types'
import { showRequestError } from '~/utils/request'

export function useRecordEditor() {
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
      Message.success(message)
      return true
    } catch (error) {
      showRequestError(error, t('操作失败'))
      return false
    } finally {
      saving.value = false
    }
  }

  return { saving, modalVisible, submit }
}
