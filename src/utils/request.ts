import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'

import type {
  AnyObject,
  DeleteParams,
  GetParams,
  PostParams,
  PutParams,
  Result,
} from '~/types'

import { createAxios } from './axios'
import { Token } from './token'

const createHeaders = () => {
  const token = Token.get()
  return token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {}
}

function withParams(url: string, params?: AnyObject | AnyObject[]) {
  if (!params) return url
  const entries = new URLSearchParams()
  for (const group of Array.isArray(params) ? params : [params]) {
    for (const [key, value] of Object.entries(group)) {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item != null && item !== '') entries.append(key, String(item))
      }
    }
  }
  if (!entries.size) return url
  const index = url.indexOf('#')
  const base = index < 0 ? url : url.slice(0, index)
  const hash = index < 0 ? '' : url.slice(index)
  const separator = base.endsWith('?') || base.endsWith('&') ? '' : base.includes('?') ? '&' : '?'
  return base + separator + entries.toString() + hash
}

function unwrapResult<T>({ data: { code, data, message } }: AxiosResponse<Result<T>>): Result<T> {
  return { code, data, message }
}

export class BaseRequest {
  axios: AxiosInstance
  constructor(config: () => AxiosRequestConfig) {
    this.axios = createAxios(config)
  }

  static instance(config: () => AxiosRequestConfig = createHeaders): BaseRequest {
    return new BaseRequest(config)
  }

  get<T>(url: string, { params }: GetParams) {
    url = withParams(url, params)
    return this.axios.get<Result<T>>(url).then(unwrapResult)
  }

  post<T>(url: string, { params, body = {} }: PostParams) {
    url = withParams(url, params)
    return this.axios.post<Result<T>>(url, body).then(unwrapResult)
  }

  put<T>(url: string, { params, body = {} }: PutParams) {
    url = withParams(url, params)
    return this.axios.put<Result<T>>(url, body).then(unwrapResult)
  }

  delete<T>(url: string, { params }: DeleteParams) {
    url = withParams(url, params)
    return this.axios.delete<Result<T>>(url).then(unwrapResult)
  }
}

export const request = BaseRequest.instance()
