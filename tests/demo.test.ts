// @vitest-environment jsdom
import { webcrypto } from 'node:crypto'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { AuthApi } from '../src/server/api/auth'
import { RoleApi } from '../src/server/api/role'
import { UserApi } from '../src/server/api/user'
import { DEMO_KEY, menusFor, readDemo, ROLE_MENU, USER_MENU } from '../src/server/demo'
import { useAuthStore } from '../src/stores/auth'

beforeEach(async () => {
  vi.stubGlobal('crypto', webcrypto)
  setActivePinia(createPinia())
  await useAuthStore().login('admin', '123456')
})

afterEach(() => {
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
  expect(created?.name).toBe(body.name)
  expect((await RoleApi.deleteRole({ id: created?.id })).code).toBe(0)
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
  expect((await RoleApi.deleteRole(role)).code).not.toBe(0)
  expect((await RoleApi.updateRole({ ...role, name: '仓库二' })).code).toBe(0)
  const saved = (await UserApi.fetchUserList({ username: user.username })).data?.records[0]
  expect(saved?.role?.name).toBe('仓库二')
  expect(saved).not.toHaveProperty('password')
  expect(saved).not.toHaveProperty('credential')
  expect((await UserApi.deleteUser({ id: saved?.id })).code).toBe(0)
  expect((await RoleApi.deleteRole(role)).code).toBe(0)
  expect((await AuthApi.login(user.username, user.password)).code).not.toBe(0)
})

it('只勾选子菜单不会获得同级页面，权限变更后旧会话失效', async () => {
  expect(menusFor([102, USER_MENU])[0].children?.map(item => item.id)).toEqual([USER_MENU])
  expect(menusFor([102])).toEqual([])
  const auth = useAuthStore()
  await auth.login('test2', '123456')
  expect(auth.menus[1].children?.map(item => item.id)).toEqual([USER_MENU])
  expect((await RoleApi.fetchRoleList()).code).not.toBe(0)
  expect((await UserApi.updateUser({ ...auth.user, roleId: 1 })).code).not.toBe(0)
  const previous = createPinia()
  setActivePinia(previous)
  await useAuthStore().login('admin', '123456')
  const role = readDemo().roles.find(item => item.id === 2)
  expect((await RoleApi.updateRole({ ...role, menuIdList: [ROLE_MENU] })).code).toBe(0)
  expect(auth.refreshSession()).toBe(false)
  expect(auth.hasLogin).toBe(false)
})

it('保护内置管理员和当前账号，写入失败不留下半份数据', async () => {
  expect((await UserApi.deleteUser({ id: 1 })).code).not.toBe(0)
  expect((await RoleApi.deleteRole({ id: 1 })).code).not.toBe(0)
  expect((await RoleApi.updateRole({ ...readDemo().roles[0], menuIdList: [101] })).code).not.toBe(0)
  const previous = localStorage.getItem(DEMO_KEY)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new Error('空间不足')
  })
  expect((await UserApi.updateProfile({ name: '不应保存' })).code).not.toBe(0)
  expect(localStorage.getItem(DEMO_KEY)).toBe(previous)
})
