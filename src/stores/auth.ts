import { t } from '~/i18n'
import router from '~/router'
import { AuthApi } from '~/server/api/auth'
import type { Session } from '~/types'
import { availableMenus, checkRoutePermission } from '~/utils/permission'

export const useAuthStore = defineStore('authStore', () => {
  const session = shallowRef<Session>()
  const user = computed(() => session.value?.user)
  const hasLogin = computed(() => !!session.value)
  const menus = computed(() => session.value?.menus ?? [])
  const actions = computed(() => session.value?.actions ?? [])
  let initialized = false
  let generation = 0
  let restoring: Promise<boolean> | undefined

  async function logout() {
    generation++
    restoring = undefined
    session.value = undefined
    initialized = true
    useTabStore().removeAllTabs()
    await AuthApi.logout()
  }

  function applySession(next: Session) {
    const allowed = availableMenus(next.menus, router, next.actions)
    if (!allowed.length) return false
    const tabs = useTabStore()
    tabs.tabs = tabs.tabs.filter((tab) => {
      const route = router.resolve(tab.path)
      return route.name === tab.name && route.meta.requiresAuth
        && checkRoutePermission(allowed, route, next.actions)
    })
    session.value = { ...next, menus: allowed }
    initialized = true
    return true
  }

  async function login(username: string, password: string) {
    const request = ++generation
    restoring = undefined
    const result = await AuthApi.login(username, password)
    if (request !== generation) return t('登录状态已失效')
    if (result.code !== 0 || !result.data) return result.message || t('登录失败')
    useTabStore().removeAllTabs()
    if (!applySession(result.data)) {
      await logout()
      return t('当前角色没有可访问的页面')
    }
  }

  async function refreshSession() {
    const request = ++generation
    const next = await AuthApi.restore()
    // 已退出或已启动新会话时，丢弃旧请求的结果。
    if (request !== generation) return hasLogin.value
    if (!next || (session.value && next.subject !== session.value.subject) || !applySession(next)) {
      await logout()
      return false
    }
    return true
  }

  function restoreSession() {
    if (initialized) return Promise.resolve(hasLogin.value)
    if (!restoring) {
      const pending = refreshSession().finally(() => {
        if (restoring === pending) restoring = undefined
      })
      restoring = pending
    }
    return restoring
  }

  return { user, hasLogin, menus, actions, login, logout, restoreSession, refreshSession }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
