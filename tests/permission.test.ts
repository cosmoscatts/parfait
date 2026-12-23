// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

import { Conditional } from '../src/utils/conditional'
import { checkRoutePermission } from '../src/utils/permission'

describe('前端菜单权限', () => {
  const menus = () => [{
    id: 1,
    title: '系统管理',
    children: [{ id: 2, title: '用户管理', path: '/system/user' }],
  }]

  it('可以访问已分配的二级菜单', () => {
    expect(checkRoutePermission(menus(), { path: '/system/user', name: 'UserPage' })).toBe(true)
  })

  it('未分配的菜单和空菜单均不可访问', () => {
    expect(checkRoutePermission(menus(), { path: '/system/role', name: 'RolePage' })).toBe(false)
    expect(checkRoutePermission([], { path: '/system/user', name: 'UserPage' })).toBe(false)
  })

  it('保留个人资料白名单', () => {
    expect(checkRoutePermission(menus(), { path: '/profile', name: 'ProfilePage' })).toBe(true)
  })

  it('守卫同时满足多个条件时只执行首个匹配动作', () => {
    const next = vi.fn()
    Conditional.some([[false, () => next('未匹配')], [true, () => next('首页')], [true, next]])
    expect(next).toHaveBeenCalledExactlyOnceWith('首页')
  })
})

it('详情页可复用列表权限，菜单高亮不会授予权限，编辑操作单独检查', () => {
  const menus = [{ id: 103, title: '供应商管理', path: '/suppliers' }]
  const path = '/suppliers/001'
  const name = 'SupplierDetailPage'
  const meta = { activeMenu: '/suppliers' }
  expect(checkRoutePermission(menus, { path, name, meta })).toBe(false)
  const detail = { path, name, meta: { ...meta, accessMenu: '/suppliers' } }
  expect(checkRoutePermission(menus, detail)).toBe(true)
  const edit = { path, name, meta: { ...detail.meta, action: 'supplier:edit' } }
  expect(checkRoutePermission(menus, edit)).toBe(false)
  expect(checkRoutePermission(menus, edit, ['supplier:edit'])).toBe(true)
})
