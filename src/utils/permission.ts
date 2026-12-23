import type { RouteLocationNormalized, Router } from 'vue-router'

import { WHITE_LIST } from '~/router/constants'
import type { Menu } from '~/types'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    activeMenu?: string
    accessMenu?: string
    action?: string
    menuGroup?: boolean
  }
}

export function menuPaths(menus: Menu[]): string[] {
  return menus.flatMap(menu => menu.children ? menuPaths(menu.children) : menu.path ? [menu.path] : [])
}

// 后端决定授权、层级和排序，前端只剔除本版本无法打开的页面。
export function availableMenus(menus: Menu[], router: Router, actions: string[] = []): Menu[] {
  const result: Menu[] = []
  for (const menu of menus) {
    if (menu.children) {
      const children = availableMenus(menu.children, router, actions)
      if (children.length) result.push({ ...menu, children })
      continue
    }
    if (!menu.path?.startsWith('/') || menu.path.startsWith('//')) continue
    const route = router.resolve(menu.path)
    if (!route.name || WHITE_LIST.includes(String(route.name)) || route.matched.at(-1)?.meta.menuGroup || route.meta.requiresAuth !== true) {
      if (import.meta.env.DEV) console.warn('忽略未注册的业务菜单', menu.path)
      continue
    }
    if (route.meta.action && !actions.includes(route.meta.action)) continue
    result.push({ ...menu, path: route.path })
  }
  return result
}

export function findFirstRouteInPermission(restoreLastTab = true): string {
  const { settings } = useUiStore()
  const last = useTabStore().tabs.at(-1)
  // 恢复会话时已重新解析并剔除失权的页签。
  if (restoreLastTab && settings.showTabs && settings.cacheTabs && last) return last.path
  return menuPaths(useAuthStore().menus)[0] ?? '/403'
}

interface RouteTarget {
  path: string
  name: RouteLocationNormalized['name'] | null
  meta?: RouteLocationNormalized['meta']
}

// 详情页显式声明授权归属，高亮菜单本身不授予访问权限。
export function checkRoutePermission(menus: Menu[], { path, name, meta }: RouteTarget, actions: string[] = []): boolean {
  if (!menus.length || !path || name === '') return false
  if (typeof name === 'string' && WHITE_LIST.includes(name)) return true
  if (meta?.action && !actions.includes(meta.action)) return false
  return menuPaths(menus).includes(meta?.accessMenu ?? path)
}
