import { t } from '~/i18n'
import type { PageData, Pagination, Result } from '~/types'

export function usePagedList<T, Q extends Partial<Pagination>>(
  fetchList: (query: Q) => Promise<Result<PageData<T> | null>>,
) {
  const records = shallowRef<T[]>([])
  const pagination = reactive({ current: 1, pageSize: 10, total: 0 })
  const loading = ref(false)
  let filters: Q | undefined

  async function loadPage(current: number) {
    loading.value = true
    try {
      const { data, message } = await fetchList({ ...(filters ?? {} as Q), current, pageSize: pagination.pageSize })
      if (!data) {
        records.value = []
        pagination.total = 0
        Message.error(message || t('查询失败'))
        return
      }
      records.value = data.records
      pagination.current = data.current ?? current
      pagination.total = data.total
    } catch {
      Message.error(t('无法读取演示数据，请检查浏览器存储'))
    } finally {
      loading.value = false
    }
  }

  function search(query: Q) {
    // 翻页和保存只沿用上次提交的筛选条件。
    filters = G.clone(query)
    return loadPage(1)
  }

  function formatRowIndex(index: number) {
    return (pagination.current - 1) * pagination.pageSize + index + 1
  }

  return { records, pagination, loading, search, loadPage, formatRowIndex }
}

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
