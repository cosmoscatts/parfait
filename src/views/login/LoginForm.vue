<script setup lang="ts">
import type { ValidatedError } from '@arco-design/web-vue/es/form/interface'
import { IconArrowRight, IconLock, IconUser } from '@arco-design/web-vue/es/icon'

import { APP_META } from '~/config'
import { t } from '~/i18n'
import { findFirstRouteInPermission } from '~/utils/permission'
import { showRequestError } from '~/utils/request'

defineOptions({ name: 'LoginForm' })

const { description } = defineProps<{ description?: string }>()
const username = defineModel<string>('username', { default: '' })
const password = defineModel<string>('password', { default: '' })

const router = useRouter()
const authStore = useAuthStore()
const { loading, startLoading, endLoading } = useLoading()
const formRef = useTemplateRef('formRef')

const formModel = reactive({ username, password })
const validateTrigger = ref<('change' | 'input' | 'focus' | 'blur')[]>(['change', 'input'])

defineExpose({ clearValidate: () => formRef.value?.clearValidate() })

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
      content: t('你好，{name}。欢迎回来！', { name: authStore.user?.displayName ?? '' }),
    })
  } catch (error) {
    showRequestError(error, t('登录失败'), true)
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
        {{ description || t('输入账号和密码。') }}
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
