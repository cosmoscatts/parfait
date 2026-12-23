import axios from 'axios'
import type { AxiosError, AxiosRequestConfig } from 'axios'

import type { Result } from '~/types'

import { Token } from './token'

const DEFAULT_TIMEOUT = 15_000

export interface RequestConfig extends AxiosRequestConfig {
  /** 为 true 时跳过统一错误处理回调，交由调用方自行处理 */
  silent?: boolean
}

export interface HttpClientOptions {
  baseURL?: string
  timeout?: number
  getToken?: () => string | null | undefined
  onUnauthorized?: (error: AxiosError) => void
  onError?: (message: string, error: AxiosError) => void
}

function serializeParams(params: Record<string, unknown>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const items = Array.isArray(value) ? value : [value]
    for (const item of items) {
      if (item != null && item !== '') search.append(key, String(item))
    }
  }
  return search.toString()
}

function resolveErrorMessage(error: AxiosError): string {
  const payload = error.response?.data
  if (payload && typeof payload === 'object' && 'message' in payload && typeof payload.message === 'string') {
    return payload.message
  }
  return error.message || 'Request failed'
}

export function createHttpClient(options: HttpClientOptions = {}) {
  const {
    baseURL = import.meta.env.VITE_BASE_API_URL,
    timeout = DEFAULT_TIMEOUT,
    getToken = () => Token.get(),
    onUnauthorized,
    onError,
  } = options

  const client = axios.create({
    baseURL,
    timeout,
    paramsSerializer: serializeParams,
  })

  client.interceptors.request.use((config) => {
    const token = getToken()
    if (token && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  })

  client.interceptors.response.use(
    response => response,
    (error: AxiosError) => {
      if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
        return Promise.reject(error)
      }
      if (error.response?.status === 401) {
        onUnauthorized?.(error)
      }
      const config = error.config as RequestConfig | undefined
      if (!config?.silent) {
        onError?.(resolveErrorMessage(error), error)
      }
      return Promise.reject(error)
    },
  )

  return {
    client,
    request<T>(config: RequestConfig): Promise<Result<T>> {
      return client.request<Result<T>>(config).then(res => res.data)
    },
    get<T>(url: string, params?: object, config?: RequestConfig): Promise<Result<T>> {
      return client.get<Result<T>>(url, { ...config, params }).then(res => res.data)
    },
    post<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<Result<T>> {
      return client.post<Result<T>>(url, data, config).then(res => res.data)
    },
    put<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<Result<T>> {
      return client.put<Result<T>>(url, data, config).then(res => res.data)
    },
    patch<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<Result<T>> {
      return client.patch<Result<T>>(url, data, config).then(res => res.data)
    },
    delete<T>(url: string, params?: object, config?: RequestConfig): Promise<Result<T>> {
      return client.delete<Result<T>>(url, { ...config, params }).then(res => res.data)
    },
    download(url: string, params?: object, config?: RequestConfig): Promise<Blob> {
      return client.get<Blob>(url, { ...config, params, responseType: 'blob' }).then(res => res.data)
    },
  }
}

export function showRequestError(error: unknown, fallback: string, showUnauthorized = false) {
  if (axios.isCancel(error)) return
  if (axios.isAxiosError(error)) {
    if (!showUnauthorized && error.response?.status === 401) return
    Message.error(resolveErrorMessage(error))
    return
  }
  Message.error(error instanceof Error ? error.message : fallback)
}

export const http = createHttpClient()
