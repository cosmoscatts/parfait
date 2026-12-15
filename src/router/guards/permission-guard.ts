import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'

import { t } from '~/i18n'
import { NO_PERMISSION } from '~/router/constants'
import { checkRoutePermission, findFirstRouteInPermission } from '~/utils'

export default function createPermissionGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
) {
  const auth = useAuthStore()
  let loggedIn = false
  try {
    loggedIn = auth.refreshSession()
  } catch {
    auth.logout()
    Message.error(t('无法读取演示数据，请检查浏览器存储'))
  }
  if (!loggedIn) {
    if (!to.meta.requiresAuth) return next()
    if (to.path !== '/') Message.error(t('请登录'))
    return next('/login')
  }
  if (to.path === '/' || to.name === 'Login') return next(findFirstRouteInPermission())
  if (!to.meta.requiresAuth || checkRoutePermission(auth.menus, to)) return next()
  Message.error(t('没有权限哦，请联系管理员'))
  next(NO_PERMISSION)
}
