import { t } from '~/i18n'
import type { Menu } from '~/types'
import { http } from '~/utils/request'

// 登录菜单和角色授权树共用同一规则，叶子节点不保留空的 children。
export function normalizeMenus(menus: Menu[] | null): Menu[] | null {
  if (!Array.isArray(menus)) return null
  const result: Menu[] = []
  for (const menu of menus) {
    if (!Number.isSafeInteger(menu?.id) || typeof menu.title !== 'string' || !menu.title.trim()) return null
    if (menu.path != null && typeof menu.path !== 'string') return null
    if (menu.icon != null && typeof menu.icon !== 'string') return null
    const children = menu.children == null ? [] : normalizeMenus(menu.children)
    if (!children) return null
    result.push({
      ...menu,
      path: menu.path ?? undefined,
      icon: menu.icon ?? undefined,
      children: children.length ? children : undefined,
    })
  }
  return result
}

export const MenuApi = {
  async fetchMenuList() {
    const result = await http.get<Menu[] | null>('/menus')
    if (result.code !== 0) return result
    const data = normalizeMenus(result.data)
    if (!data) throw new Error(t('菜单数据格式错误'))
    return { ...result, data }
  },
}
