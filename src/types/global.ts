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

export interface ListQuery extends Partial<Pagination> {
  name?: string
  createTime?: string[]
  updateTime?: string[]
}
