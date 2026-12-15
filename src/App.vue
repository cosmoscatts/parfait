<script setup lang="ts">
import { addI18nMessages, useLocale } from '@arco-design/web-vue/es/locale'
import enUS from '@arco-design/web-vue/es/locale/lang/en-us'

import { isEnglish, labelOf, t } from '~/i18n'
import { DEMO_KEY } from '~/server/demo'

defineOptions({ name: 'App' })

addI18nMessages({ 'en-US': enUS })
const route = useRoute()
watchEffect(() => {
  const locale = isEnglish.value ? 'en-US' : 'zh-CN'
  document.documentElement.lang = locale
  useLocale(locale)
  const title = typeof route.meta.title === 'string' ? labelOf(route.meta.title) : ''
  document.title = title ? `${title} · Parfait` : 'Parfait'
})

createUi()
const router = useRouter()
const auth = useAuthStore()
const ready = ref(false)
router.isReady().then(() => ready.value = true)

// 其他标签页修改了当前账号或角色时，同步会话并清理过期的访问权限。
useEventListener(window, 'storage', async (event) => {
  if (!auth.hasLogin || (event.key !== DEMO_KEY && event.key !== null)) return
  try {
    if (event.newValue && auth.refreshSession()) return
  } catch {
    Message.error(t('无法读取演示数据，请检查浏览器存储'))
  }
  if (auth.hasLogin) await auth.logout()
  await router.replace('/login')
  Message.warning(t('登录状态已失效，请重新登录'))
})
</script>

<template>
  <RouterView v-if="ready" />
  <AppPreloader v-else />
</template>
