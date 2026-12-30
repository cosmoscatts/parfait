import type { RoleQuery } from '~/server/api/role'
import type { Role } from '~/types'

import { t } from '../i18n'
import { roleLabel } from './labels'
import {
  ADMIN_ROLE_ID,
  canAssign,
  currentAccount,
  failure,
  hasAccess,
  menuKeys,
  menusFor,
  queryList,
  readDemo,
  ROLE_MENU,
  saveDemo,
  success,
} from './storage'

function saveRole(body: Role, edit: boolean) {
  const data = readDemo()
  if (!hasAccess(data, ROLE_MENU)) return failure(t('没有角色管理权限'))
  const name = body.name?.trim()
  const description = body.description?.trim()
  if (!name || !description) return failure(t('请输入角色名称和描述'))
  const previous = edit ? data.roles.find(item => item.id === body.id) : undefined
  if (edit && !previous) return failure(t('角色不存在'))
  if (data.roles.some(item => item.id !== previous?.id && item.name === name)) return failure(t('角色名称已存在'))
  const menus = menusFor(body.menuIdList ?? [])
  if (!menus.length) return failure(t('请至少选择一个可访问的页面'))
  const now = new Date().toISOString()
  const role = {
    id: previous?.id ?? data.nextRoleId++,
    name,
    description,
    menuIdList: menuKeys(menus),
    createTime: previous?.createTime ?? now,
    updateTime: now,
  }
  if ((previous && !canAssign(data, previous)) || !canAssign(data, role)) return failure(t('只能管理本人权限范围内的角色'))
  if (previous?.id === ADMIN_ROLE_ID && previous.menuIdList.length !== role.menuIdList.length) {
    return failure(t('系统管理员须保留全部权限'))
  }
  if (previous && previous.menuIdList.join() !== role.menuIdList.join()) {
    for (const user of data.users) {
      if (user.roleId === role.id) user.version++
    }
  }
  if (previous) Object.assign(previous, role)
  else data.roles.unshift(role)
  return saveDemo(data)
}

export const RoleApi = {
  async fetchRoleList(query: RoleQuery = {}) {
    const data = readDemo()
    if (!hasAccess(data, ROLE_MENU)) return failure(t('没有角色管理权限'))
    const page = queryList(data.roles, query, item => roleLabel(item.name, item.id))
    const account = currentAccount(data)
    const records = page.records.map(role => ({
      ...role,
      get displayName() {
        return roleLabel(role.name, role.id)
      },
      get displayDescription() {
        return roleLabel(role.description, role.id)
      },
      builtIn: role.id === ADMIN_ROLE_ID,
      current: account?.roleId === role.id,
      editable: canAssign(data, role),
    }))
    return success({ ...page, records })
  },

  async addRole(body: Role) {
    return saveRole(body, false)
  },

  async updateRole(body: Role & { id: number }) {
    return saveRole(body, true)
  },

  async deleteRole(id: number) {
    const data = readDemo()
    if (!hasAccess(data, ROLE_MENU)) return failure(t('没有角色管理权限'))
    const role = data.roles.find(item => item.id === id)
    if (!role) return failure(t('角色不存在'))
    if (id === ADMIN_ROLE_ID || id === currentAccount(data)?.roleId) return failure(t('不能删除系统管理员或当前角色'))
    if (!canAssign(data, role)) return failure(t('没有该角色的管理权限'))
    if (data.users.some(item => item.roleId === id)) return failure(t('该角色仍有关联用户，请先调整用户角色'))
    data.roles = data.roles.filter(item => item.id !== id)
    return saveDemo(data)
  },
} satisfies typeof import('~/server/api/role').RoleApi
