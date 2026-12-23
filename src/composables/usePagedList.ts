import { t } from '~/i18n'
import type { PageData, Pagination, Result } from '~/types'
import { cloneJson } from '~/utils/object'
import { showRequestError } from '~/utils/request'

export function usePagedList<T, Q extends Partial<Pagination>>(
  fetchList: (query: Q) => Promise<Result<PageData<T> | null>>,
) {
  const records = shallowRef<T[]>([])
  const pagination = reactive({ current: 1, pageSize: 10, total: 0 })
  const loading = ref(false)
  let filters: Q | undefined

  let revision = 0
  async function loadPage(current: number, retryEmpty = true): Promise<void> {
    const request = ++revision
    loading.value = true
    try {
      const { pageSize } = pagination
      const result = await fetchList({ ...(filters ?? {} as Q), current, pageSize })
      if (request !== revision) return
      const { data, message } = result
      if (result.code !== 0 || !data) {
        Message.error(message || t('查询失败'))
        return
      }
      const last = Math.max(1, Math.ceil(data.total / pageSize))
      // 部分后端删除末页最后一条后仍返回空页，最多补查一次。
      const returned = data.current ?? current
      if (retryEmpty && data.total && !data.records.length && current > last) {
        return loadPage(last, false)
      }
      records.value = data.records
      pagination.current = Math.max(1, Math.min(returned, last))
      pagination.total = data.total
    } catch (error) {
      if (request === revision) showRequestError(error, t('查询失败'))
    } finally {
      if (request === revision) loading.value = false
    }
  }

  function changePageSize(size: number) {
    pagination.pageSize = size
    return loadPage(1)
  }

  function search(query: Q) {
    // 翻页和保存只沿用上次提交的筛选条件。
    filters = cloneJson(query)
    return loadPage(1)
  }

  function formatRowIndex(index: number) {
    return (pagination.current - 1) * pagination.pageSize + index + 1
  }

  return { records, pagination, loading, search, loadPage, changePageSize, formatRowIndex }
}
