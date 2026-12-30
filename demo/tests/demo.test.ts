// @vitest-environment jsdom
import { webcrypto } from 'node:crypto'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, assert, beforeEach, expect, it, vi } from 'vitest'

import { useAuthStore } from '~/stores/auth'

import { AuthApi } from '../api/auth'
import { MenuApi } from '../api/menu'
import { defaultMenus } from '../api/menus'
import { ProfileApi } from '../api/profile'
import { RoleApi } from '../api/role'
import { DEMO_KEY, menusFor, readDemo, ROLE_MENU, USER_MENU } from '../api/storage'
import { UserApi } from '../api/user'

vi.mock('~/server/api/auth', () => import('../api/auth'))

beforeEach(async () => {
  vi.stubGlobal('crypto', webcrypto)
  setActivePinia(createPinia())
  await useAuthStore().login('admin', '123456')
})

afterEach(() => {
  sessionStorage.removeItem('authStore')
  localStorage.removeItem(DEMO_KEY)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('先按账号、名称、角色和日期筛选，再分页，删除末页最后一条时回退页码', async () => {
  const { data } = await UserApi.fetchUserList({ username: ' TEST ', roleId: 3, pageSize: 3, current: 2 })
  expect(data?.total).toBe(8)
  expect(data?.records.map(item => item.username)).toEqual(['test7', 'test9', 'test11'])
  expect(data?.records[0].role?.name).toBe('访客')
  expect((await UserApi.fetchUserList({ createTime: ['2000-01-01', '2000-01-02'] })).data?.total).toBe(0)
  expect((await UserApi.fetchUserList({ name: '测试11' })).data?.total).toBe(1)
  const query = { current: 2, pageSize: 3 }
  const body = { name: '质检员', description: '查看首页', menuIdList: [101] }
  expect((await RoleApi.addRole(body)).code).toBe(0)
  expect((await RoleApi.addRole(body)).code).not.toBe(0)
  expect((await RoleApi.fetchRoleList(query)).data?.records).toHaveLength(1)
  const created = (await RoleApi.fetchRoleList({ name: '质检' })).data?.records[0]
  assert.isDefined(created)
  expect(created.name).toBe(body.name)
  expect((await RoleApi.deleteRole(created.id)).code).toBe(0)
  const last = (await RoleApi.fetchRoleList(query)).data
  expect(last?.current).toBe(1)
  expect(last?.records).toHaveLength(3)
})

it('保存用户、关联角色、拒绝重复账号和删除被引用角色，列表不暴露密码', async () => {
  await RoleApi.addRole({ name: '仓库', description: '演示', menuIdList: [101] })
  const role = readDemo().roles[0]
  const user = { name: '测试仓库', username: 'store01', password: 'sample77', roleId: role.id }
  expect((await UserApi.addUser(user)).code).toBe(0)
  expect((await UserApi.addUser(user)).code).not.toBe(0)
  expect(localStorage.getItem(DEMO_KEY)).not.toContain(user.password)
  expect((await RoleApi.deleteRole(role.id)).code).not.toBe(0)
  expect((await RoleApi.updateRole({ ...role, name: '仓库二' })).code).toBe(0)
  const saved = (await UserApi.fetchUserList({ username: user.username })).data?.records[0]
  assert.isDefined(saved)
  expect(saved.role?.name).toBe('仓库二')
  expect(saved).not.toHaveProperty('password')
  expect(saved).not.toHaveProperty('credential')
  expect((await UserApi.deleteUser(saved.id)).code).toBe(0)
  expect((await RoleApi.deleteRole(role.id)).code).toBe(0)
  expect((await AuthApi.login(user.username, user.password)).code).not.toBe(0)
})

it('只勾选子菜单不会获得同级页面，权限变更后旧会话失效', async () => {
  expect(menusFor([102, USER_MENU])[0].children?.map(item => item.id)).toEqual([USER_MENU])
  expect(menusFor([102])).toEqual([])
  const auth = useAuthStore()
  await auth.login('test2', '123456')
  expect(auth.menus[1].children?.map(item => item.id)).toEqual([USER_MENU])
  expect((await RoleApi.fetchRoleList()).code).not.toBe(0)
  const operator = readDemo().users.find(user => user.id === 3)
  assert.isDefined(operator)
  expect((await UserApi.updateUser({ ...operator, roleId: 1 })).code).not.toBe(0)
  const previous = createPinia()
  setActivePinia(previous)
  await useAuthStore().login('admin', '123456')
  const role = readDemo().roles.find(item => item.id === 2)
  assert.isDefined(role)
  expect((await RoleApi.updateRole({ ...role, menuIdList: [ROLE_MENU] })).code).toBe(0)
  expect(await auth.refreshSession()).toBe(false)
  expect(auth.hasLogin).toBe(false)
})

it('保护内置管理员和当前账号，写入失败不留下半份数据', async () => {
  expect((await UserApi.deleteUser(1)).code).not.toBe(0)
  expect((await RoleApi.deleteRole(1)).code).not.toBe(0)
  expect((await RoleApi.updateRole({ ...readDemo().roles[0], menuIdList: [101] })).code).not.toBe(0)
  const previous = localStorage.getItem(DEMO_KEY)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new Error('空间不足')
  })
  expect((await ProfileApi.updateProfile({ name: '不应保存' })).code).not.toBe(0)
  expect(localStorage.getItem(DEMO_KEY)).toBe(previous)
})

it('旧库格式错误时提示先备份，不覆盖原有内容', () => {
  for (const raw of ['{', '{"users":[],"roles":[null],"nextUserId":1,"nextRoleId":1}']) {
    localStorage.setItem(DEMO_KEY, raw)
    expect(readDemo).toThrow('README')
    expect(localStorage.getItem(DEMO_KEY)).toBe(raw)
  }
})

it('旧库增加预置菜单时只有内置管理员获得新页面，普通角色按授权回显', async () => {
  const saved = localStorage.getItem(DEMO_KEY)
  const item = { id: 103, title: '供应商管理', path: '/suppliers' }
  defaultMenus.push(item)
  try {
    const data = readDemo()
    expect(data.roles[0].menuIdList).toContain(103)
    expect(data.roles[1].menuIdList).not.toContain(103)
    expect(localStorage.getItem(DEMO_KEY)).toBe(saved)
    expect((await MenuApi.fetchMenuList()).data).toContainEqual(item)
    expect((await RoleApi.updateRole({ ...data.roles[1], menuIdList: [103, 101] })).code).toBe(0)
    expect(readDemo().roles[1].menuIdList).toEqual([101, 103])
  } finally {
    defaultMenus.pop()
  }
  expect(readDemo().roles[1].menuIdList).toEqual([101])
})

it('限制可分配菜单，禁止借角色编辑修改越权角色', async () => {
  const operator = readDemo().roles[1]
  await RoleApi.updateRole({ ...operator, menuIdList: [ROLE_MENU] })
  await useAuthStore().login('test2', '123456')
  const menus = (await MenuApi.fetchMenuList()).data
  expect(menus?.[0].children?.map(item => item.id)).toEqual([ROLE_MENU])
  expect((await RoleApi.updateRole({ ...operator, menuIdList: [USER_MENU] })).code).not.toBe(0)
  expect((await RoleApi.updateRole({ ...readDemo().roles[0], menuIdList: [ROLE_MENU] })).code).not.toBe(0)
})

it('从旧会话恢复时只使用有效身份，菜单和头像从最新资料重建', async () => {
  setActivePinia(createPinia())
  const data = readDemo()
  sessionStorage.setItem('authStore', JSON.stringify({
    user: { id: 2, avatar: './assets/default-avatar-85ff2b27.jpg' },
    hasLogin: true,
    version: 0,
    menus: [{ path: '/system/user' }],
  }))
  const auth = useAuthStore()
  expect(await auth.restoreSession()).toBe(true)
  expect(auth.menus.map(item => item.path)).toEqual(['/dashboard'])
  expect(auth.user?.avatar).toBeUndefined()
  const account = data.users.find(item => item.id === 2)
  if (!account) throw new Error('缺少测试账号')
  account.avatar = 'data:image/png;base64,AA=='
  localStorage.setItem(DEMO_KEY, JSON.stringify(data))
  await auth.refreshSession()
  expect(auth.user?.avatar).toBe(account.avatar)
})
