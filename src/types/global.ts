import type { App } from 'vue'

export type UserModule = (app: App) => void
export type { App as AppContext }

export interface AnyObject {
  [key: string]: unknown
}

export interface Result<T = unknown> {
  code: number
  data: T
  message?: string
}

export interface PageData<T = unknown> {
  current?: number
  records: T[]
  total: number
}

export interface Pagination {
  current: number
  pageSize: number
  total?: number
}

// ----- Http -----

type T = AnyObject | AnyObject[]

export interface HttpParams extends AnyObject {
  params?: T
}

export type GetParams = HttpParams

export interface PostParams extends HttpParams {
  body?: T
}

export type PutParams = PostParams

export type DeleteParams = HttpParams
