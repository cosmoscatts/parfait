import type { RouteLocationNormalized } from 'vue-router'

import { labelOf, t } from '~/i18n'
import { APP_MENU } from '~/config'
import type { Menu } from '~/types'
import { WHITE_LIST } from '~/router/constants'

function menuPaths(menus: Menu[]): string[] {
  return menus.flatMap(menu => menu.children ? menuPaths(menu.children) : menu.path ? [menu.path] : [])
}

export function findFirstRouteInPermission(restoreLastTab = true): string {
  const { settings } = useUiStore()
  const paths = menuPaths(useAuthStore().menus)
  const last = useTabStore().tabs.at(-1)
  if (restoreLastTab && settings.showTabs && settings.cacheTabs && last && paths.includes(last.path)) return last.path
  return paths[0] ?? '/403'
}

// 白名单只免除菜单匹配，登录要求由路由守卫先行检查。
export function checkRoutePermission(
  menus: Menu[],
  { path, name }: Pick<RouteLocationNormalized, 'path' | 'name'>,
): boolean {
  if (!menus.length || !path || name === '') return false
  if (typeof name === 'string' && WHITE_LIST.includes(name)) return true
  return menuPaths(menus).includes(path)
}

interface PageAccess {
  title: string
  path: string
  allowed: boolean
}

// 登录预览和工作台共用同一份页面清单。个人资料随登录开放，不参与菜单授权。
export function pageAccess(menuIds: number[]): PageAccess[] {
  function collect(menus: Menu[]): PageAccess[] {
    return menus.flatMap((item) => {
      if (item.children) return collect(item.children)
      if (!item.path) return []
      return [{ title: labelOf(item.title), path: item.path, allowed: menuIds.includes(item.id) }]
    })
  }
  const pages = collect(APP_MENU.defaultMenus)
  pages.push({ title: t('个人资料与安全'), path: '/profile', allowed: pages.some(page => page.allowed) })
  return pages
}
