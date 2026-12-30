<script setup lang="ts">
import { DEMO_PASSWORD } from '../../api/auth'
import { type DemoLoginOption, demoLogins } from '../../api/preview'
import { watchChanges } from '../../api/storage'
import { t } from '../../i18n'

import AccountSelector from './AccountSelector.vue'
import PermissionPreview from './PermissionPreview.vue'
import LoginForm from '~/views/login/LoginForm.vue'
import LoginLayout from '~/views/login/LoginLayout.vue'

defineOptions({ name: 'LoginPage' })

const formRef = useTemplateRef('formRef')
const username = ref(import.meta.env.DEV ? 'admin' : '')
const accounts = shallowRef<DemoLoginOption[]>([])
function refreshAccounts() {
  try {
    accounts.value = demoLogins()
  } catch (error) {
    accounts.value = []
    Message.error(error instanceof Error && !(error instanceof DOMException)
      ? error.message
      : t('无法读取本地演示数据，请检查浏览器存储权限。'))
  }
}
refreshAccounts()
watchChanges(refreshAccounts)

const current = computed(() => accounts.value.find(item => item.username === username.value.trim()))
const password = ref(import.meta.env.DEV && current.value?.useDefaultPassword ? DEMO_PASSWORD : '')
const selected = computed(() => username.value.trim() ? current.value : accounts.value[0])

function selectAccount(account: DemoLoginOption) {
  username.value = account.username
  password.value = account.useDefaultPassword ? DEMO_PASSWORD : ''
  formRef.value?.clearValidate()
}
</script>

<template>
  <LoginLayout>
    <template #badge>
      <span class="text-11.5px font-mono px-2.5 py-1 rounded-full border border-solid border-white/12 bg-white/5 text-white/65">
        Vue 3.5 · Vite 7 · TS 5.9
      </span>
    </template>
    <template #intro>
      <PermissionPreview :selected="selected" />
    </template>
    <template #status>
      <div class="hidden lg:inline-flex items-center gap-1.5 text-12px text-[var(--pf-text-3)]">
        <span class="w-6px h-6px rounded-full bg-success" />
        <span>{{ t('本地演示') }}</span>
      </div>
    </template>
    <template #footer>
      <span class="hidden lg:inline">{{ t('演示数据仅保存在当前浏览器') }}</span>
    </template>

    <LoginForm
      ref="formRef"
      v-model:username="username"
      v-model:password="password"
      :description="accounts.length ? t('输入账号和密码，或选择下方的演示账号。') : undefined"
    />
    <AccountSelector v-if="accounts.length" :accounts="accounts" :current-demo="current" @select="selectAccount" />
  </LoginLayout>
</template>
