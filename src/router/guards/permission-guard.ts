import axios from 'axios'
import type { RouteLocationNormalized } from 'vue-router'

import { t } from '~/i18n'
import { NO_PERMISSION } from '~/router/constants'
import { checkRoutePermission, findFirstRouteInPermission, menuPaths } from '~/utils/permission'
import { showRequestError } from '~/utils/request'

export default async function createPermissionGuard(to: RouteLocationNormalized) {
  const auth = useAuthStore()
  const isLogin = to.name === 'Login'
  if (!isLogin && to.meta.requiresAuth === false) return true
  try {
    if (!await auth.restoreSession()) {
      if (isLogin) return true
      if (to.path !== '/') Message.error(t('请登录'))
      return '/login'
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      await auth.logout()
      return isLogin ? true : '/login'
    }
    showRequestError(error, t('会话恢复失败，请重试'))
    return isLogin ? true : { path: '/500', query: { retry: to.fullPath } }
  }
  if (to.path === '/' || isLogin) return findFirstRouteInPermission()
  if (to.matched.at(-1)?.meta.menuGroup) {
    return menuPaths(auth.menus).find(path => path.startsWith(to.path + '/')) ?? NO_PERMISSION
  }
  if (to.meta.requiresAuth && checkRoutePermission(auth.menus, to, auth.actions)) return true
  Message.error(t('没有权限哦，请联系管理员'))
  return NO_PERMISSION
}
