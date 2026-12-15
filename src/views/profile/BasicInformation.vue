<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'BasicInformation' })

const {
  tabIdx = 1,
} = defineProps<{
  tabIdx?: number
}>()

const formRef = useTemplateRef('formRef')
const authStore = useAuthStore()
const { saving, submit } = useRecordEditor()
const formModel = reactive({ name: authStore.user?.name ?? '' })

function resetFormModel() {
  formModel.name = authStore.user?.name ?? ''
  formRef.value?.clearValidate()
}
watch(() => tabIdx, resetFormModel)

async function handleSubmit() {
  if (!formRef.value || await formRef.value.validate()) return
  if (await submit(() => UserApi.updateProfile({ name: formModel.name }), t('信息更新成功'))) resetFormModel()
}
</script>

<template>
  <div class="max-w-460px">
    <div class="mb-5">
      <h3 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
        {{ t('基础资料') }}
      </h3>
      <p class="mt-1 text-12.5px text-[var(--pf-text-3)] m-0">
        {{ t('更新你的显示名称，修改后会立即同步至顶部导航栏与用户列表。') }}
      </p>
    </div>

    <a-form ref="formRef" :model="formModel" layout="vertical" size="large">
      <a-form-item :label="t('登录账号')">
        <a-input :model-value="authStore.user?.username ?? ''" disabled />
      </a-form-item>

      <a-form-item
        field="name"
        :label="t('名称')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, message: t('名称是必须的') },
        ]"
        :validate-trigger="['change', 'input']"
      >
        <a-input
          v-model="formModel.name"
          :placeholder="t('请输入名称...')"
          allow-clear
        />
      </a-form-item>

      <div class="flex items-center gap-2.5 pt-2">
        <a-button
          type="primary"
          :loading="saving"
          @click="handleSubmit"
        >
          {{ t('更新信息') }}
        </a-button>
        <a-button @click="resetFormModel">
          {{ t('重置') }}
        </a-button>
      </div>
    </a-form>
  </div>
</template>
