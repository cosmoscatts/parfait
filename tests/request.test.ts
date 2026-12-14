// @vitest-environment jsdom
import { expect, it } from 'vitest'

import { BaseRequest } from '../src/utils/request'

it('请求层只解包 Axios 响应，保留业务状态、消息和数据', async () => {
  const request = new BaseRequest(() => ({}))
  const result = { code: 1001, message: '演示响应', data: { id: 11 } }
  request.axios.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: result,
  })
  await expect(request.get<{ id: number }>('/users/11', {})).resolves.toEqual(result)
})

it('数组使用重复参数，保留零、false、原有查询串和单次请求头', async () => {
  const request = new BaseRequest(() => ({ headers: { Authorization: 'Bearer demo' } }))
  request.axios.defaults.headers.common['X-Client'] = 'web'
  request.axios.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 0, data: { url: config.url, headers: config.headers } },
  })
  const { data } = await request.get<{ url: string; headers: Record<string, string> }>('/items?source=demo#list', {
    params: { id: [2, 3], page: 0, enabled: false, empty: [], missing: undefined, text: '甲&乙' },
  })
  const url = new URL(data.url, 'http://localhost')
  expect(url.searchParams.getAll('id')).toEqual(['2', '3'])
  expect(Object.fromEntries(url.searchParams)).toEqual({ source: 'demo', id: '3', page: '0', enabled: 'false', text: '甲&乙' })
  expect(url.hash).toBe('#list')
  expect(data.headers.Authorization).toBe('Bearer demo')
  expect(data.headers['X-Client']).toBe('web')
  const response = await request.axios.get('/items', { headers: { 'X-Request': 'one' } })
  expect(response.config.headers.get('X-Request')).toBe('one')
  expect(response.config.headers.get('Authorization')).toBe('Bearer demo')
})
