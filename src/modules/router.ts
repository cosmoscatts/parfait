import axios from 'axios'

import { t } from '~/i18n'
import router, { createRouterGuard } from '~/router'
import type { UserModule } from '~/types'
import { http } from '~/utils/request'

export const install: UserModule = ({ use }) => {
  const auth = useAuthStore()
  // 请求仅在发起时的会话中生效，避免旧会话迟到的 401 影响下一位用户。
  const owners = new WeakMap<object, typeof auth.user>()
  http.client.interceptors.request.use((config) => {
    owners.set(config, auth.user)
    return config
  })
  http.client.interceptors.response.use(undefined, async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config
      && auth.hasLogin && owners.get(error.config) === auth.user) {
      await auth.logout()
      Message.warning(t('登录状态已失效，请重新登录'))
      await router.replace('/login')
    }
    throw error
  })
  createRouterGuard(router)
  use(router)
}
