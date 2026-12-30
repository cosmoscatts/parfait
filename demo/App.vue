<script setup lang="ts">
import { t } from '~/i18n'
import { checkRoutePermission } from '~/utils/permission'
import { showRequestError } from '~/utils/request'

import { watchChanges } from './api/storage'

// 用相对路径引用原组件，避免命中演示别名后循环导入。
import App from '../src/App.vue'

defineOptions({ name: 'DemoApp' })

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

watchChanges(async (reset) => {
  if (!auth.hasLogin) return
  try {
    if (reset) {
      await auth.logout()
    } else if (await auth.refreshSession()) {
      if (route.meta.requiresAuth && !checkRoutePermission(auth.menus, route, auth.actions)) {
        await router.replace('/403')
      }
      return
    }
    await router.replace('/login')
    Message.warning(t('登录状态已失效，请重新登录'))
  } catch (error) {
    showRequestError(error, t('会话恢复失败，请重试'))
  }
})
</script>

<template>
  <App />
</template>
