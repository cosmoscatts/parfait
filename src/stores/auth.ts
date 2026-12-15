import { t } from '~/i18n'
import { AuthApi } from '~/server/api/auth'
import { menusFor, publicUser, readDemo } from '~/server/demo'
import type { Menu, User } from '~/types'
import { Token } from '~/utils/token'

export const useAuthStore = defineStore(
  'authStore',
  () => {
    const user = ref<User>()
    const version = ref(0)
    const hasLogin = ref(false)
    const menus = ref<Menu[]>([])

    function logout() {
      hasLogin.value = false
      user.value = undefined
      menus.value = []
      version.value = 0
      Token.remove()
      return useTabStore().removeAllTabs()
    }

    function applyUser(account: User) {
      const allowed = menusFor(account.role?.menuIdList ?? [])
      if (!allowed.length) return false
      user.value = account
      menus.value = allowed
      hasLogin.value = true
      return true
    }

    async function login(username: string, password: string) {
      const result = await AuthApi.login(username, password)
      if (!result.data) return result.message
      await logout()
      if (!applyUser(result.data.user)) return t('当前角色没有可访问的页面')
      version.value = result.data.version
    }

    // 账号、密码或权限发生变化时，不能沿用上次登录的菜单快照。
    function refreshSession() {
      if (!hasLogin.value) return false
      const data = readDemo()
      const account = data.users.find(item => item.id === user.value?.id)
      if (account && account.version === version.value && applyUser(publicUser(account, data.roles))) return true
      logout()
      return false
    }

    return { user, version, hasLogin, menus, login, logout, refreshSession }
  },
  {
    persist: {
      storage: sessionStorage,
      afterHydrate({ store }) {
        // 旧会话中打包后的默认头像带有上次构建的哈希，保留用户自定义头像。
        const user: User | undefined = store.user
        const prefix = new URL('./assets/default-avatar-', document.baseURI).href
        if (user?.avatar?.startsWith(prefix) && /^[\w-]+\.jpg$/.test(user.avatar.slice(prefix.length))) {
          user.avatar = undefined
        }
      },
    },
  },
)

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
