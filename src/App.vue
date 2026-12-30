<script setup lang="ts">
import { addI18nMessages, useLocale } from '@arco-design/web-vue/es/locale'
import enUS from '@arco-design/web-vue/es/locale/lang/en-us'

import { APP_META } from '~/config'
import { isEnglish, labelOf } from '~/i18n'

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
const ready = ref(false)
router.isReady().then(() => ready.value = true)
</script>

<template>
  <RouterView v-if="ready" />
  <AppPreloader v-else />
</template>
