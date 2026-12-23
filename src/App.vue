<script setup lang="ts">
import { addI18nMessages, useLocale } from '@arco-design/web-vue/es/locale'
import enUS from '@arco-design/web-vue/es/locale/lang/en-us'

import { APP_META } from '~/config'
import { isEnglish, labelOf, t } from '~/i18n'
import { preview } from '~/server/api/preview'
import { checkRoutePermission } from '~/utils/permission'
import { showRequestError } from '~/utils/request'

defineOptions({ name: 'App' })

addI18nMessages({ 'en-US': enUS })
const route = useRoute()
watchEffect(() => {
  const locale = isEnglish.value ? 'en-US' : 'zh-CN'
  document.documentElement.lang = locale
  useLocale(locale)
  const title = typeof route.meta.title === 'string' ? labelOf(route.meta.title) : ''
  document.title = title ? `${title} · ${APP_META.name}` : APP_META.name
})

createUi()
const router = useRouter()
const auth = useAuthStore()
const ready = ref(false)
router.isReady().then(() => ready.value = true)

preview?.watchChanges(async (reset) => {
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
  <RouterView v-if="ready" />
  <AppPreloader v-else />
</template>
