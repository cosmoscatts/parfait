// @vitest-environment jsdom
import { AxiosError } from 'axios'
import { expect, it, vi } from 'vitest'

import { TOKEN_KEY } from '../src/config'
import * as crypto from '../src/utils/crypto'
import { createHttpClient } from '../src/utils/request'
import { Token } from '../src/utils/token'

it('损坏的凭据只清理一次，不阻塞后续请求和重新登录', async () => {
  const decode = vi.spyOn(crypto, 'cryptoDecode').mockImplementationOnce(() => {
    throw new Error('Malformed UTF-8 data')
  })
  sessionStorage.setItem(TOKEN_KEY, 'invalid')
  try {
    const http = createHttpClient()
    http.client.defaults.adapter = async config => ({
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: { code: 0, data: config.headers.get('Authorization') },
    })
    expect((await http.get('/session')).data).toBeUndefined()
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(Token.get()).toBeNull()
    expect(decode).toHaveBeenCalledTimes(1)
    Token.set('new-token')
    expect(Token.get()).toBe('new-token')
  } finally {
    decode.mockRestore()
    Token.remove()
  }
})

it('只从当前标签页读取令牌，忽略旧的共享凭据', () => {
  Token.set('tab-token')
  expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  localStorage.setItem(TOKEN_KEY, sessionStorage.getItem(TOKEN_KEY) ?? '')
  Token.remove()
  try {
    expect(Token.get()).toBeNull()
  } finally {
    localStorage.removeItem(TOKEN_KEY)
  }
})

it('兼容旧版令牌，动态注入认证头且不覆盖单次显式请求头', async () => {
  // 由 crypto-js 4.2.0 生成的测试数据。
  sessionStorage.setItem(TOKEN_KEY, 'U2FsdGVkX19V6+ZJGRWnm4ZdSdig1DG4OahuZIwTrSMGXGlc69CTiOo4lixAy9wK')
  const http = createHttpClient()
  http.client.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 0, data: config.headers.get('Authorization') },
  })

  try {
    expect((await http.get<string | undefined>('/session')).data).toBe('Bearer parfait-legacy-token')
    Token.set('new-token')
    expect((await http.get<string | undefined>('/session')).data).toBe('Bearer new-token')
    expect((await http.get<string | undefined>('/session', undefined, {
      headers: { Authorization: 'Bearer custom' },
    })).data).toBe('Bearer custom')
    Token.remove()
    expect((await http.get<string | undefined>('/session')).data).toBeUndefined()
  } finally {
    Token.remove()
  }
})

it('支持无参 GET、查询参数序列化、FormData 上传、Config 透传与 Blob 下载', async () => {
  const http = createHttpClient({ getToken: () => 'demo' })
  http.client.defaults.headers.common['X-Client'] = 'web'
  http.client.defaults.adapter = async (config) => {
    if (config.responseType === 'blob') {
      return {
        config,
        status: 200,
        statusText: 'OK',
        headers: {},
        data: new Blob(['csv-content'], { type: 'text/csv' }),
      }
    }
    return {
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: {
        code: 0,
        message: 'ok',
        data: {
          uri: http.client.getUri(config),
          headers: config.headers,
          timeout: config.timeout,
          isFormData: config.data instanceof FormData,
        },
      },
    }
  }

  const listResult = await http.get<{ uri: string; headers: Record<string, string> }>(
    '/items?source=demo',
    { id: [2, 3], page: 0, enabled: false, empty: '', missing: undefined, text: '甲&乙' },
    { headers: { 'X-Request': 'one' } },
  )
  const url = new URL(listResult.data.uri, 'http://localhost')
  expect(url.searchParams.getAll('id')).toEqual(['2', '3'])
  expect(Object.fromEntries(url.searchParams)).toEqual({
    source: 'demo',
    id: '3',
    page: '0',
    enabled: 'false',
    text: '甲&乙',
  })
  expect(listResult.data.headers.Authorization).toBe('Bearer demo')
  expect(listResult.data.headers['X-Client']).toBe('web')
  expect(listResult.data.headers['X-Request']).toBe('one')

  const form = new FormData()
  form.append('name', 'parfait')
  const uploadResult = await http.post<{ isFormData: boolean; timeout: number }>('/upload', form, { timeout: 30_000 })
  expect(uploadResult.data.isFormData).toBe(true)
  expect(uploadResult.data.timeout).toBe(30_000)

  const blob = await http.download('/export', { format: 'csv' })
  expect(blob).toBeInstanceOf(Blob)
  expect(blob.size).toBeGreaterThan(0)
})

it('响应拦截器区分 401、静默错误与取消请求', async () => {
  const onUnauthorized = vi.fn()
  const onError = vi.fn()
  const http = createHttpClient({ getToken: () => undefined, onUnauthorized, onError })

  http.client.defaults.adapter = async (config) => {
    if (config.url === '/canceled') {
      throw new AxiosError('canceled', 'ERR_CANCELED', config)
    }
    const status = config.url === '/unauthorized' ? 401 : 500
    throw new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, {
      config,
      status,
      statusText: status === 401 ? 'Unauthorized' : 'Internal Server Error',
      headers: {},
      data: { message: status === 401 ? '登录已过期' : '服务异常' },
    })
  }

  await expect(http.get('/unauthorized')).rejects.toThrow()
  expect(onUnauthorized).toHaveBeenCalledTimes(1)
  expect(onError).toHaveBeenCalledWith('登录已过期', expect.any(AxiosError))

  onError.mockClear()
  await expect(http.get('/error', undefined, { silent: true })).rejects.toThrow()
  expect(onError).not.toHaveBeenCalled()

  await expect(http.get('/canceled')).rejects.toThrow()
  expect(onError).not.toHaveBeenCalled()
})
