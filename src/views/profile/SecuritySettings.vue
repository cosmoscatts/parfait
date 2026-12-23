<script setup lang="ts">
import { t } from '~/i18n'
import { AuthApi } from '~/server/api/auth'
import { showRequestError } from '~/utils/request'

defineOptions({ name: 'SecuritySettings' })

const {
  tabIdx = 1,
} = defineProps<{
  tabIdx?: number
}>()

const formRef = useTemplateRef('formRef')
const validateTrigger = ref<('change' | 'input' | 'focus' | 'blur')[]>(['change', 'input', 'focus'])

const authStore = useAuthStore()

interface FormModel {
  password: string
  newPass: string
  checkPass: string
}

const baseFormModel: FormModel = {
  password: '',
  newPass: '',
  checkPass: '',
}
const formModel = reactive<FormModel>({
  ...baseFormModel,
})

function resetFormModel() {
  Object.assign(formModel, baseFormModel)
  formRef.value?.clearValidate()
}

watch(() => tabIdx, resetFormModel)

const router = useRouter()
const saving = ref(false)
async function handleSubmit() {
  if (saving.value || !formRef.value || await formRef.value.validate()) return
  saving.value = true
  try {
    const result = await AuthApi.changePassword(formModel.password, formModel.newPass)
    if (result.code !== 0) {
      Message.error(result.message || t('密码修改失败'))
      return
    }
    await authStore.logout()
    await router.replace('/login')
    Message.success(t('密码修改成功，请重新登录'))
  } catch (error) {
    showRequestError(error, t('密码修改失败'))
  } finally {
    saving.value = false
  }
}

function validatePassword() {
  return {
    validator: (_: unknown, cb: (message?: string) => void) => {
      const { newPass, checkPass } = formModel
      if (newPass === '' || checkPass === '') {
        cb()
      } else {
        if (newPass !== checkPass) cb(t('两次密码输入不一致'))
        else cb()
      }
    },
  }
}
</script>

<template>
  <div class="max-w-460px">
    <div class="mb-5">
      <h3 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
        {{ t('修改登录密码') }}
      </h3>
      <p class="mt-1 text-12.5px text-[var(--pf-text-3)] m-0">
        {{ t('新密码至少 6 位且不能与旧密码相同，保存后将退出当前会话并要求重新登录。') }}
      </p>
    </div>

    <a-form ref="formRef" :model="formModel" layout="vertical" size="large">
      <a-form-item
        field="password"
        :label="t('旧密码')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, message: t('旧密码是必须的') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input-password
          v-model="formModel.password"
          :placeholder="t('请输入你的旧密码...')"
          allow-clear
        />
      </a-form-item>

      <a-form-item
        field="newPass"
        :label="t('新密码')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, minLength: 6, message: t('新密码至少 6 位') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input-password
          v-model="formModel.newPass"
          :placeholder="t('请输入你的新密码...')"
          allow-clear
        />
      </a-form-item>

      <a-form-item
        field="checkPass"
        :label="t('确认新密码')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, message: t('确认新密码是必须的') },
          { ...validatePassword() },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input-password
          v-model="formModel.checkPass"
          :placeholder="t('请输入确认新密码...')"
          allow-clear
        />
      </a-form-item>

      <div class="flex items-center gap-2.5 pt-2">
        <a-button
          type="primary"
          :loading="saving"
          @click="handleSubmit"
        >
          {{ t('更新密码') }}
        </a-button>
        <a-button @click="resetFormModel">
          {{ t('重置') }}
        </a-button>
      </div>
    </a-form>
  </div>
</template>
