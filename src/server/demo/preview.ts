import { labelOf, t } from '~/i18n'
import type { Menu } from '~/types'

import type { DemoLoginOption, PageAccess, Preview } from '../api/preview'
import { DEMO_PASSWORD } from './auth'
import { roleLabel } from './labels'
import { defaultMenus } from './menus'
import { ADMIN_ID, menuKeys, readDemo, watchChanges } from './storage'

// 登录预览和工作台共用同一份页面清单。个人资料随登录开放，不参与菜单授权。
function pageAccess(menuIds: number[]): PageAccess[] {
  function collect(menus: Menu[]): PageAccess[] {
    return menus.flatMap((item) => {
      if (item.children) return collect(item.children)
      if (!item.path) return []
      return [{ title: labelOf(item.title), path: item.path, allowed: menuIds.includes(item.id) }]
    })
  }
  const pages = collect(defaultMenus)
  pages.push({ title: t('个人资料与安全'), path: '/profile', allowed: pages.some(page => page.allowed) })
  return pages
}

export const preview: Preview = {
  password: DEMO_PASSWORD,
  roleLabel,
  watchChanges,
  pageAccess,
  menuKeys,
  // 只展示预设演示账号。删除、改名后不再推荐，也不展示后来创建的同名账号。
  demoLogins(): DemoLoginOption[] {
    const { users, roles } = readDemo()
    const presets = [
      { id: ADMIN_ID, username: 'admin' },
      { id: 3, username: 'test2' },
      { id: 2, username: 'test1' },
    ]
    return presets.flatMap(({ id, username }) => {
      const user = users.find(item => item.id === id && item.username === username)
      if (!user) return []
      const role = roles.find(item => item.id === user.roleId)
      if (!role) return []
      return [{ username, role: role.name, roleId: role.id, menuIds: role.menuIdList, useDefaultPassword: !user.credential }]
    })
  },
}
