<script setup lang="ts">
import type { ValidatedError } from '@arco-design/web-vue/es/form/interface'
import { IconArrowRight, IconLock, IconUser } from '@arco-design/web-vue/es/icon'

import { APP_META } from '~/config'
import { t } from '~/i18n'
import { roleLabel, userLabel } from '~/i18n/demo'
import { DEMO_PASSWORD, type DemoLoginOption } from '~/server/api/auth'
import { findFirstRouteInPermission } from '~/utils'

defineOptions({ name: 'LoginForm' })

const { accounts } = defineProps<{ accounts: DemoLoginOption[] }>()
const username = defineModel<string>('username', { required: true })

const router = useRouter()
const authStore = useAuthStore()
const { loading, startLoading, endLoading } = useLoading()
const formRef = useTemplateRef('formRef')

const currentDemo = computed(() => accounts.find(item => item.username === username.value.trim()))
const formModel = reactive({
  username,
  password: import.meta.env.DEV && currentDemo.value?.useDefaultPassword ? DEMO_PASSWORD : '',
})

const validateTrigger = ref<('change' | 'input' | 'focus' | 'blur')[]>(['change', 'input'])

function selectDemoAccount(account: DemoLoginOption) {
  username.value = account.username
  formModel.password = account.useDefaultPassword ? DEMO_PASSWORD : ''
  formRef.value?.clearValidate()
}

async function submit({ errors }: { errors?: Record<string, ValidatedError> }) {
  if (errors || loading.value) return
  startLoading()
  try {
    const error = await authStore.login(formModel.username, formModel.password)
    if (error) {
      Message.error(error)
      return
    }
    await router.replace(findFirstRouteInPermission())
    ANotification.success({
      title: t('登录成功'),
      content: t('你好，{name}。欢迎回来！', { name: userLabel(authStore.user?.name, authStore.user?.id) ?? '' }),
    })
  } catch {
    Message.error(t('登录失败，请检查浏览器存储和安全上下文'))
  } finally {
    endLoading()
  }
}
</script>

<template>
  <div class="w-full">
    <div class="mb-6">
      <h2 class="text-24px font-semibold tracking-tight text-[var(--pf-text-1)] m-0">
        {{ t('欢迎回到 {name}', { name: APP_META.name }) }}
      </h2>
      <p class="mt-1.5 text-13.5px text-[var(--pf-text-3)] m-0">
        {{ t('输入账号和密码，或选择下方的演示账号。') }}
      </p>
    </div>

    <a-form
      ref="formRef"
      :model="formModel"
      layout="vertical"
      size="large"
      class="pf-login-form"
      @submit="submit"
    >
      <a-form-item
        field="username"
        :label="t('账号')"
        hide-asterisk
        feedback
        class="!mb-4"
        :rules="[
          { required: true, message: t('请输入账号') },
          { minLength: 5, message: t('账号至少 5 位') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input
          v-model="formModel.username"
          autocomplete="username"
          :placeholder="t('请输入你的账号...')"
          allow-clear
        >
          <template #prefix>
            <IconUser class="text-[var(--pf-text-3)]" />
          </template>
        </a-input>
      </a-form-item>

      <a-form-item
        field="password"
        :label="t('密码')"
        hide-asterisk
        feedback
        class="!mb-5"
        :rules="[
          { required: true, message: t('请输入密码') },
          { minLength: 6, message: t('密码至少 6 位') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input-password
          v-model="formModel.password"
          autocomplete="current-password"
          :placeholder="t('请输入你的密码...')"
          allow-clear
        >
          <template #prefix>
            <IconLock class="text-[var(--pf-text-3)]" />
          </template>
        </a-input-password>
      </a-form-item>

      <a-form-item class="!mb-0">
        <a-button
          long
          type="primary"
          html-type="submit"
          size="large"
          :loading="loading"
          class="!h-42px font-medium"
        >
          <span>{{ t('登录') }}</span>
          <template #icon>
            <IconArrowRight v-if="!loading" />
          </template>
        </a-button>
      </a-form-item>
    </a-form>

    <div v-if="accounts.length" class="mt-6 pt-5 border-t border-t-solid border-[var(--pf-border-subtle)]">
      <div class="flex items-center justify-between mb-2.5">
        <span class="text-12px font-medium text-[var(--pf-text-2)]">{{ t('演示账号') }}</span>
        <span class="text-11.5px font-mono text-[var(--pf-text-3)]">
          {{ currentDemo && !currentDemo.useDefaultPassword ? t('请输入修改后的密码') : t('初始密码 {password}', { password: DEMO_PASSWORD }) }}
        </span>
      </div>
      <div class="grid grid-flow-col auto-cols-fr gap-2">
        <button
          v-for="item in accounts"
          :key="item.username"
          type="button"
          class="min-w-0 flex flex-col items-start px-2.5 py-2.5 rounded-8px border border-solid text-left cursor-pointer transition-all duration-150"
          :class="currentDemo === item
            ? 'border-primary bg-primary_soft'
            : 'border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/55 hover:border-[var(--pf-border-strong)] hover:bg-[var(--pf-bg-subtle)]'"
          @click="selectDemoAccount(item)"
        >
          <span
            class="max-w-full truncate text-12.5px font-medium leading-tight"
            :title="roleLabel(item.role, item.roleId)"
            :class="currentDemo === item ? 'text-primary' : 'text-[var(--pf-text-1)]'"
          >
            {{ roleLabel(item.role, item.roleId) }}
          </span>
          <span class="text-11px font-mono text-[var(--pf-text-3)] mt-1">
            {{ item.username }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pf-login-form :deep(.arco-form-item-label) {
  font-size: 13px;
  font-weight: 500;
  color: var(--pf-text-2);
}

.pf-login-form :deep(.arco-input-wrapper) {
  background-color: var(--pf-bg-surface);
  border: 1px solid var(--pf-border-strong);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.pf-login-form :deep(.arco-input-wrapper:hover) {
  border-color: var(--pf-text-3);
}

.pf-login-form :deep(.arco-input-wrapper.arco-input-focus) {
  border-color: rgb(var(--primary-6));
  box-shadow: 0 0 0 3px var(--pf-primary-soft);
}
</style>
