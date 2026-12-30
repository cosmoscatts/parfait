import type { UserQuery } from '~/server/api/user'
import type { UserForm } from '~/types'

import { t } from '../i18n'
import { makeCredential } from './auth'
import { roleLabel, userLabel } from './labels'
import type { Account, DemoData } from './storage'
import {
  ADMIN_ID,
  canAssign,
  currentAccount,
  failure,
  hasAccess,
  publicUser,
  queryList,
  readDemo,
  saveDemo,
  success,
  USER_MENU,
} from './storage'

function canManage(data: DemoData, user: Account) {
  const role = data.roles.find(item => item.id === user.roleId)
  return role && canAssign(data, role)
}

async function saveUser(body: UserForm, edit: boolean) {
  const username = body.username?.trim()
  const name = body.name?.trim()
  if (!username || username.length < 5 || !name) return failure(t('账号至少 5 位，名称不能为空'))
  const password = body.password ?? ''
  if (!edit && (!password.trim() || password.length < 6)) return failure(t('密码至少需要 6 位'))
  const credential = edit ? undefined : await makeCredential(password)
  const data = readDemo()
  if (!hasAccess(data, USER_MENU)) return failure(t('没有用户管理权限'))
  const previous = edit ? data.users.find(item => item.id === body.id) : undefined
  if (edit && !previous) return failure(t('用户不存在'))
  if (data.users.some(item => item.id !== previous?.id && item.username === username)) return failure(t('账号已存在'))
  const role = data.roles.find(item => item.id === body.roleId)
  if (!role) return failure(t('请选择有效角色'))
  if ((previous && !canManage(data, previous)) || !canAssign(data, role)) return failure(t('不能管理超出本人权限的用户'))
  if (previous?.id === ADMIN_ID && (previous.username !== username || previous.roleId !== role.id)) {
    return failure(t('内置管理员的账号和角色不可修改'))
  }
  const now = new Date().toISOString()
  const fields = { name, username, avatar: body.avatar, roleId: role.id, updateTime: now }
  if (previous) {
    if (previous.roleId !== role.id || previous.username !== username) previous.version++
    Object.assign(previous, fields)
  } else {
    data.users.unshift({ ...fields, id: data.nextUserId++, createTime: now, version: 0, credential })
  }
  return saveDemo(data)
}

export const UserApi = {
  async fetchUserList(query: UserQuery = {}) {
    const data = readDemo()
    if (!hasAccess(data, USER_MENU)) return failure(t('没有用户管理权限'))
    const keyword = query.username?.trim().toLowerCase() ?? ''
    const users = data.users.filter(item => item.username.toLowerCase().includes(keyword)
      && (query.roleId == null || item.roleId === query.roleId))
    const page = queryList(users, query, item => userLabel(item.name, item.id))
    const records = page.records.map((user) => {
      const record = publicUser(user, data.roles)
      return {
        ...record,
        get displayName() {
          return userLabel(user.name, user.id)
        },
        get roleName() {
          return roleLabel(record.role?.name, user.roleId)
        },
      }
    })
    return success({ ...page, records })
  },

  async fetchRoleOptions() {
    const data = readDemo()
    if (!hasAccess(data, USER_MENU)) return []
    return data.roles.map(role => ({
      value: role.id,
      get label() {
        return roleLabel(role.name, role.id)
      },
      disabled: !canAssign(data, role),
    }))
  },

  addUser(body: UserForm) {
    return saveUser(body, false)
  },

  updateUser(body: UserForm & { id: number }) {
    return saveUser(body, true)
  },

  async deleteUser(id: number) {
    const data = readDemo()
    const user = data.users.find(item => item.id === id)
    if (!user) return failure(t('用户不存在'))
    if (id === ADMIN_ID || id === currentAccount(data)?.id) return failure(t('不能删除内置管理员或当前用户'))
    if (!hasAccess(data, USER_MENU) || !canManage(data, user)) return failure(t('没有该用户的管理权限'))
    data.users = data.users.filter(item => item.id !== id)
    return saveDemo(data)
  },
} satisfies typeof import('~/server/api/user').UserApi
