import dayjs from 'dayjs'

import { t } from '~/i18n'
import type { Menu, PageData, Pagination, Result, Role, User } from '~/types'

import { defaultMenus } from './menus'

export const DEMO_KEY = 'PARFAIT_DEMO_V1'
export const ADMIN_ID = 1
export const ADMIN_ROLE_ID = 1
export const USER_MENU = 10201
export const ROLE_MENU = 10202

export type DemoRole = Required<Omit<Role, 'builtIn' | 'current' | 'editable'>>
export interface Account extends Required<Pick<User, 'id' | 'username' | 'name' | 'roleId' | 'createTime' | 'updateTime'>> {
  avatar?: string
  credential?: { salt: string; hash: string }
  version: number
}

export interface DemoData {
  users: Account[]
  roles: DemoRole[]
  nextUserId: number
  nextRoleId: number
}

export interface ListQuery extends Partial<Pagination> {
  name?: string
  createTime?: string[]
  updateTime?: string[]
}

// 权限只授予可访问的页面。父节点由已授权的子节点推导，不能据此开放全部子菜单。
export function menusFor(ids: number[], source = defaultMenus): Menu[] {
  const menus: Menu[] = []
  for (const item of source) {
    if (item.children) {
      const children = menusFor(ids, item.children)
      if (children.length) menus.push({ ...item, children })
    } else if (item.path && ids.includes(item.id)) {
      menus.push({ ...item })
    }
  }
  return menus
}

export function menuKeys(menus: Menu[]): number[] {
  return menus.flatMap(item => item.children ? menuKeys(item.children) : [item.id])
}

function seed(): DemoData {
  const now = new Date().toISOString()
  const dates = { createTime: now, updateTime: now }
  const roles = [
    { id: ADMIN_ROLE_ID, name: '系统管理员', description: '管理全部用户和角色', menuIdList: menuKeys(defaultMenus), ...dates },
    { id: 2, name: '用户管理员', description: '维护用户信息', menuIdList: [101, USER_MENU], ...dates },
    { id: 3, name: '访客', description: '访问首页和个人资料', menuIdList: [101], ...dates },
  ]
  const users = Array.from({ length: 15 }, (_, index) => ({
    id: index + 2,
    username: 'test' + (index + 1),
    name: '测试' + (index + 1),
    roleId: index % 2 ? 2 : 3,
    version: 0,
    ...dates,
  }))
  users.push({ id: ADMIN_ID, username: 'admin', name: 'admin', roleId: ADMIN_ROLE_ID, version: 0, ...dates })
  return { users, roles, nextUserId: users.length + 1, nextRoleId: roles.length + 1 }
}

// 每次读取独立快照，写入成功后才对下一次查询可见。
export function readDemo(): DemoData {
  const raw = localStorage.getItem(DEMO_KEY)
  if (raw === null) {
    const data = seed()
    localStorage.setItem(DEMO_KEY, JSON.stringify(data))
    return data
  }
  const invalidData = () => new Error(t('演示数据格式异常，请先备份，再按 README 的“数据与重置”说明恢复。'))
  let data: DemoData
  try {
    data = JSON.parse(raw)
  } catch {
    throw invalidData()
  }
  if (!Array.isArray(data?.users) || !Array.isArray(data?.roles)
    || data.users.some(user => !Number.isInteger(user?.id) || typeof user.username !== 'string')
    || !Number.isInteger(data.nextUserId) || !Number.isInteger(data.nextRoleId)) {
    throw invalidData()
  }
  // 旧角色只认仍存在的叶子菜单，按当前菜单顺序回显，不写回浏览器。
  const available = menuKeys(defaultMenus)
  for (const role of data.roles) {
    if (!Number.isInteger(role?.id) || !Array.isArray(role.menuIdList)) throw invalidData()
    role.menuIdList = role.id === ADMIN_ROLE_ID
      ? [...available]
      : available.filter(id => role.menuIdList.includes(id))
  }
  return data
}

export function success<T>(data: T): Result<T> {
  return { code: 0, data }
}

export function failure(message: string): Result<null> {
  return { code: 1, message, data: null }
}

// 同一文档写入不会触发 storage 事件，主动通知会话和工作台。
const changed = new EventTarget()

export function watchChanges(listener: (reset: boolean) => void) {
  useEventListener(changed, 'change', () => listener(false))
  useEventListener(window, 'storage', (event) => {
    if (event.key === DEMO_KEY || event.key === null) listener(event.newValue === null)
  })
}

export function saveDemo(data: DemoData, notify = true) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(data))
    if (notify) changed.dispatchEvent(new Event('change'))
    return success(null)
  } catch {
    return failure(t('保存失败，请检查浏览器存储权限和剩余空间'))
  }
}

export function publicUser(account: Account, roles: DemoRole[]): User {
  const { id, username, name, roleId, avatar, createTime, updateTime } = account
  return { id, username, name, roleId, avatar, createTime, updateTime, builtIn: id === ADMIN_ID, role: roles.find(item => item.id === roleId) }
}

export function currentAccount(data: DemoData) {
  const raw = sessionStorage.getItem('authStore')
  if (!raw) return
  try {
    const session = JSON.parse(raw)
    if (!session?.hasLogin) return
    return data.users.find(item => item.id === session.user?.id && item.version === session.version)
  } catch {
    return undefined
  }
}

export function hasAccess(data: DemoData, menuId: number) {
  const account = currentAccount(data)
  return data.roles.some(role => role.id === account?.roleId && role.menuIdList.includes(menuId))
}

export function canAssign(data: DemoData, role: DemoRole) {
  const account = currentAccount(data)
  const own = data.roles.find(item => item.id === account?.roleId)
  return !!own && role.menuIdList.every(id => own.menuIdList.includes(id))
}

function inRange(value: string, range?: string[]) {
  if (!range?.length) return true
  const date = dayjs(value).format('YYYY-MM-DD')
  return (!range[0] || date >= range[0]) && (!range[1] || date <= range[1])
}

export function queryList<T extends { name: string; createTime: string; updateTime: string }>(
  items: T[],
  query: ListQuery,
  displayName?: (item: T) => string | undefined,
): PageData<T> {
  const keyword = query.name?.trim().toLowerCase() ?? ''
  const matches = items.filter(item => (!keyword || item.name.toLowerCase().includes(keyword)
    || displayName?.(item)?.toLowerCase().includes(keyword))
  && inRange(item.createTime, query.createTime) && inRange(item.updateTime, query.updateTime))
  const total = matches.length
  if (!query.pageSize || query.pageSize < 1) return { total, records: matches }
  const size = query.pageSize
  const current = Math.max(1, Math.min(query.current ?? 1, Math.ceil(total / size)))
  return { total, current, records: matches.slice((current - 1) * size, current * size) }
}
