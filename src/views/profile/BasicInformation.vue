<script setup lang="ts">
import { t } from '~/i18n'
import { ProfileApi } from '~/server/api/profile'

defineOptions({ name: 'BasicInformation' })

const {
  name,
  tabIdx = 1,
} = defineProps<{
  name: string
  tabIdx?: number
}>()

const emit = defineEmits<{ saved: [] }>()
const formRef = useTemplateRef('formRef')
const authStore = useAuthStore()
const { saving, submit } = useRecordEditor()
const formModel = reactive({ name })

function resetFormModel() {
  formModel.name = name
  formRef.value?.clearValidate()
}
watch([() => tabIdx, () => name], resetFormModel)

async function handleSubmit() {
  if (!formRef.value || await formRef.value.validate()) return
  if (await submit(() => ProfileApi.updateProfile({ name: formModel.name }), t('信息更新成功'))) emit('saved')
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
        <a-input :model-value="authStore.user?.account ?? ''" disabled />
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
