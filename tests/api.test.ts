// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, expect, it, vi } from 'vitest'

import { AuthApi } from '~/server/api/auth'
import { MenuApi } from '~/server/api/menu'
import { ProfileApi } from '~/server/api/profile'
import { RoleApi } from '~/server/api/role'
import { UserApi } from '~/server/api/user'
import { useAuthStore } from '~/stores/auth'
import { menuPaths } from '~/utils/permission'
import { http } from '~/utils/request'
import { Token } from '~/utils/token'

const originalAdapter = http.client.defaults.adapter
const session = {
  subject: '00021',
  user: { displayName: '李华' },
  menus: [{ id: 1, title: '首页', path: '/dashboard' }],
  actions: [],
}

afterEach(() => {
  http.client.defaults.adapter = originalAdapter
  Token.remove()
})

it.each([
  { subject: '  ' },
  { user: null },
  { user: { displayName: '' } },
  { user: { displayName: '李华', avatar: 42 } },
  { menus: undefined },
  { menus: [{ id: 1, title: '分组', children: [null] }] },
  { menus: [{ id: 1, title: '首页', path: 42 }] },
  { menus: [{ id: 1, title: '首页', children: {} }] },
  { actions: 'read' },
])('登录及恢复时拒绝异常会话 %j', async (invalid) => {
  http.client.defaults.adapter = async (config) => {
    const data = config.url === '/auth/login' ? { token: 'pending' } : { ...session, ...invalid }
    return { config, status: 200, statusText: 'OK', headers: {}, data: { code: 0, data } }
  }
  await expect(AuthApi.login('worker21', 'test-password')).rejects.toThrow('会话数据格式错误')
  expect(Token.get()).toBeNull()
  Token.set('existing')
  await expect(AuthApi.restore()).resolves.toBeNull()
})

it('会话与角色授权树统一处理空值，空子菜单仍可作为页面访问', async () => {
  const menus = [{
    id: 2,
    title: '分组',
    path: null,
    icon: null,
    children: [
      { ...session.menus[0], children: [] },
      { id: 3, title: '角色管理', path: '/system/role', children: null },
    ],
  }]
  const data = { ...session, user: { ...session.user, account: null, avatar: null, subtitle: null }, actions: null, menus }
  http.client.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 0, data: config.url === '/menus' ? menus : data },
  })
  Token.set('current')
  const restored = await AuthApi.restore()
  expect(restored?.user).toEqual(session.user)
  expect(restored?.actions).toEqual([])
  expect(restored?.menus[0].path).toBeUndefined()
  expect(restored?.menus[0].icon).toBeUndefined()
  expect(menuPaths(restored?.menus ?? [])).toEqual(['/dashboard', '/system/role'])
  expect((await MenuApi.fetchMenuList()).data).toEqual(restored?.menus)
})

it('已登录时刷新到无效身份，清除令牌、用户和菜单，后续导航不能恢复旧会话', async () => {
  setActivePinia(createPinia())
  const auth = useAuthStore()
  let data: unknown = session
  http.client.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 0, data },
  })
  Token.set('current')
  expect(await auth.restoreSession()).toBe(true)
  expect(auth.menus).toHaveLength(1)
  data = { ...session, menus: null }
  expect(await auth.refreshSession()).toBe(false)
  expect(auth.hasLogin).toBe(false)
  expect(auth.user).toBeUndefined()
  expect(auth.menus).toEqual([])
  expect(Token.get()).toBeNull()
  expect(await auth.restoreSession()).toBe(false)
})

it('临时故障保留现有凭据，恢复重试时保留工号前导零', async () => {
  Token.set('current')
  http.client.defaults.adapter = async () => {
    throw new Error('offline')
  }
  await expect(AuthApi.restore()).rejects.toThrow('offline')
  expect(Token.get()).toBe('current')
  http.client.defaults.adapter = async config => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 0, data: session },
  })
  expect(await AuthApi.restore()).toEqual(session)
})

it('用户、角色、个人资料和密码写入正确的地址及请求体', async () => {
  const requests: unknown[] = []
  http.client.defaults.adapter = async (config) => {
    requests.push([config.method, config.url, config.data && JSON.parse(config.data)])
    return { config, status: 200, statusText: 'OK', headers: {}, data: { code: 0, data: null } }
  }
  const user = { username: 'worker21', name: '李华', roleId: 9 }
  const role = { name: '采购员', description: '采购管理', menuIdList: [1, 3] }
  await UserApi.addUser(user)
  await UserApi.updateUser({ ...user, id: 0 })
  await UserApi.deleteUser(0)
  await RoleApi.addRole(role)
  await RoleApi.updateRole({ ...role, id: 9 })
  await RoleApi.deleteRole(9)
  await ProfileApi.updateProfile({ name: '小李' })
  await AuthApi.changePassword('old', 'new')
  expect(requests).toEqual([
    ['post', '/users', user],
    ['put', '/users/0', { ...user, id: 0 }],
    ['delete', '/users/0', undefined],
    ['post', '/roles', role],
    ['put', '/roles/9', { ...role, id: 9 }],
    ['delete', '/roles/9', undefined],
    ['put', '/profile', { name: '小李' }],
    ['put', '/auth/password', { oldPassword: 'old', newPassword: 'new' }],
  ])
})

it('缺失或不安全的主键不得发出写请求', () => {
  const adapter = vi.fn()
  http.client.defaults.adapter = adapter
  const row = JSON.parse('{}')
  expect(() => UserApi.updateUser(row)).toThrow('记录编号无效')
  expect(() => UserApi.deleteUser(row.id)).toThrow('记录编号无效')
  expect(() => RoleApi.updateRole({ id: Number.NaN })).toThrow('记录编号无效')
  expect(() => RoleApi.deleteRole(Number.MAX_SAFE_INTEGER + 1)).toThrow('记录编号无效')
  expect(adapter).not.toHaveBeenCalled()
})
