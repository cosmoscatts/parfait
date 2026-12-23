// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'

import { usePagedList } from '../src/composables/usePagedList'
import type { PageData, Pagination, Result } from '../src/types'

interface Query extends Partial<Pagination> {
  keyword: string
}

function page(records: string[], total = records.length) {
  return { code: 0, data: { records, total } }
}

it('迟到的查询不会覆盖新结果，翻页使用提交时的条件', async () => {
  let finish!: (result: Result<PageData<string>>) => void
  const first = new Promise<Result<PageData<string>>>((resolve) => {
    finish = resolve
  })
  const fetch = vi.fn(async (query: Query) => query.keyword === '旧' ? first : page(['新'], 15))
  const list = usePagedList(fetch)
  const old = list.search({ keyword: '旧' })
  const query = { keyword: '新' }
  await list.search(query)
  query.keyword = '未提交'
  finish(page(['旧']))
  await old
  expect(list.records.value).toEqual(['新'])
  expect(list.loading.value).toBe(false)
  await list.loadPage(2)
  expect(fetch).toHaveBeenLastCalledWith({ keyword: '新', pageSize: 10, current: 2 })
  await list.changePageSize(20)
  expect(fetch).toHaveBeenLastCalledWith({ keyword: '新', pageSize: 20, current: 1 })
})

it('后端删除末页最后一条后没有回退页码时只补查一次', async () => {
  const fetch = vi.fn(async ({ current }: Pagination) => current === 2 ? page([], 10) : page(['001'], 10))
  const list = usePagedList(fetch)
  await list.loadPage(2)
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(list.pagination.current).toBe(1)
  expect(list.records.value).toEqual(['001'])
})
